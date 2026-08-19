import {
  type Env,
  FALLBACK_CONFERENCES,
  FALLBACK_ROOMS,
  error,
  json,
  newId,
  nowSql,
  parseBody,
  queryAll,
  requireAuth,
  runSql,
  writeAudit,
} from '../lib'

export async function handleListRooms(request: Request, env: Env) {
  const auth = await requireAuth(request, env)
  if (auth.error) return auth.error
  let rows = await queryAll(env, 'SELECT * FROM ywconf_rooms ORDER BY room_code')
  if (!rows || !rows.length) rows = FALLBACK_ROOMS
  return json({ success: true, data: rows })
}

export async function handleListConferences(request: Request, env: Env) {
  const auth = await requireAuth(request, env)
  if (auth.error) return auth.error
  const url = new URL(request.url)
  const status = url.searchParams.get('status') || ''
  const confType = url.searchParams.get('type') || ''
  const page = Math.max(1, Number(url.searchParams.get('page') || 1))
  const pageSize = Math.min(50, Math.max(5, Number(url.searchParams.get('pageSize') || 10)))

  let rows = await queryAll<Record<string, unknown>>(
    env,
    `SELECT c.*, r.room_name, r.sip_uri, r.mcu_node
     FROM ywconf_conferences c
     LEFT JOIN ywconf_rooms r ON r.id = c.room_id
     ORDER BY c.scheduled_start DESC`,
  )
  if (!rows || !rows.length) {
    rows = FALLBACK_CONFERENCES.map((c) => {
      const room = FALLBACK_ROOMS.find((r) => r.id === c.room_id)
      return { ...c, room_name: room?.room_name, sip_uri: room?.sip_uri, mcu_node: room?.mcu_node }
    })
  }

  if (status) rows = rows.filter((r) => String(r.status) === status)
  if (confType) rows = rows.filter((r) => String(r.conf_type) === confType)

  if (auth.user.role === 'ROLE_INSTITUTION_USER') {
    rows = rows.filter((r) => r.status === 'RUNNING' || r.status === 'FINISHED' || r.status === 'SCHEDULED')
  }

  const total = rows.length
  const start = (page - 1) * pageSize
  const data = rows.slice(start, start + pageSize)
  return json({ success: true, data, total, page, pageSize })
}

export async function handleCreateConference(request: Request, env: Env) {
  const auth = await requireAuth(request, env, ['ROLE_SUPER_ADMIN', 'ROLE_TRAINING_HOST'])
  if (auth.error) return auth.error
  const body = await parseBody<{
    title?: string
    conf_type?: string
    room_id?: string
    scheduled_start?: string
    scheduled_end?: string
    max_participants?: number
  }>(request)

  if (!body?.title || !body.conf_type || !body.scheduled_start || !body.scheduled_end) {
    return error('请完整填写会议主题、类型与起止时间')
  }

  const allowed = ['EXPERT_SEMINAR', 'SKILL_TRAINING', 'SUPERVISION_INSPECTION', 'EMERGENCY_DISPATCH']
  if (!allowed.includes(body.conf_type)) return error('会议类型不合法')

  const id = newId('c')
  const confNo = `CONF${nowSql().replace(/[-: ]/g, '').slice(0, 12)}`
  const ok = await runSql(
    env,
    `INSERT INTO ywconf_conferences
      (id, conf_no, title, conf_type, host_id, host_name, room_id, scheduled_start, scheduled_end, status, max_participants, is_recording)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'SCHEDULED', ?, 1)`,
    [
      id,
      confNo,
      body.title,
      body.conf_type,
      auth.user.id,
      auth.user.full_name,
      body.room_id || 'r-02',
      body.scheduled_start,
      body.scheduled_end,
      Number(body.max_participants || 50),
    ],
  )

  await writeAudit(env, auth.user, 'CREATE_CONFERENCE', request, 200)
  return json({
    success: true,
    data: {
      id,
      conf_no: confNo,
      title: body.title,
      conf_type: body.conf_type,
      host_id: auth.user.id,
      host_name: auth.user.full_name,
      room_id: body.room_id || 'r-02',
      scheduled_start: body.scheduled_start,
      scheduled_end: body.scheduled_end,
      status: 'SCHEDULED',
      persisted: ok,
      mcu_node: 'MCU-NODE-ZHEJIANG-01',
    },
  })
}
