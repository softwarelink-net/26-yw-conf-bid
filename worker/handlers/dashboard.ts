import {
  type Env,
  FALLBACK_AGENCIES,
  FALLBACK_CONFERENCES,
  FALLBACK_INSPECTIONS,
  FALLBACK_ROOMS,
  TREND_SERIES,
  YIWU_LAYOUT,
  isPrivacyBlurEnabled,
  isWatermarkEnabled,
  json,
  queryAll,
  requireAuth,
} from '../lib'

export async function handleDashboard(request: Request, env: Env) {
  const auth = await requireAuth(request, env)
  if (auth.error) return auth.error

  let conferences = await queryAll<Record<string, unknown>>(env, 'SELECT * FROM ywconf_conferences')
  if (!conferences || !conferences.length) conferences = FALLBACK_CONFERENCES as unknown as Record<string, unknown>[]

  let agencies = await queryAll<Record<string, unknown>>(env, 'SELECT * FROM ywconf_agencies')
  if (!agencies || !agencies.length) agencies = FALLBACK_AGENCIES as unknown as Record<string, unknown>[]

  let inspections = await queryAll<Record<string, unknown>>(env, 'SELECT * FROM ywconf_inspection_logs')
  if (!inspections || !inspections.length) inspections = FALLBACK_INSPECTIONS as unknown as Record<string, unknown>[]

  let rooms = await queryAll<Record<string, unknown>>(env, 'SELECT * FROM ywconf_rooms')
  if (!rooms || !rooms.length) rooms = FALLBACK_ROOMS as unknown as Record<string, unknown>[]

  const running = conferences.filter((c) => c.status === 'RUNNING').length
  const scheduled = conferences.filter((c) => c.status === 'SCHEDULED').length
  const finished = conferences.filter((c) => c.status === 'FINISHED').length
  const onlineAgencies = agencies.filter((a) => a.online_device_status === 'ONLINE').length
  const busyAgencies = agencies.filter((a) => a.online_device_status === 'BUSY').length
  const offlineAgencies = agencies.filter((a) => a.online_device_status === 'OFFLINE').length
  const liveParticipants = conferences
    .filter((c) => c.status === 'RUNNING')
    .reduce((s, c) => s + Number(c.current_participants || 0), 0)
  const avgScore =
    agencies.length > 0
      ? Math.round((agencies.reduce((s, a) => s + Number(a.last_inspection_score || 0), 0) / agencies.length) * 10) / 10
      : 96.5
  const occupiedRooms = rooms.filter((r) => r.status === 'OCCUPIED').length
  const mcuLoad = Math.min(98, Math.round((liveParticipants / 64) * 1000) / 10 || 43.8)
  const coverage = Math.round((onlineAgencies / Math.max(agencies.length, 1)) * 1000) / 10

  const heatmap = YIWU_LAYOUT.map((n) => {
    const st = agencies.find((s) => s.id === n.id) || FALLBACK_AGENCIES.find((s) => s.id === n.id)
    return {
      ...n,
      agency_name: st?.agency_name || n.name,
      score: Number(st?.last_inspection_score || 96),
      children: Number(st?.enrolled_children || 0),
      status: String(st?.online_device_status || 'ONLINE'),
    }
  })

  const radar = [
    {
      name: '安全卫生',
      value: Math.round(
        inspections.reduce((s, i) => s + Number(i.safety_hygiene_score || 0), 0) / Math.max(inspections.length, 1),
      ),
    },
    {
      name: '婴幼儿照护',
      value: Math.round(
        inspections.reduce((s, i) => s + Number(i.infant_care_score || 0), 0) / Math.max(inspections.length, 1),
      ),
    },
    {
      name: '合规管理',
      value: Math.round(
        inspections.reduce((s, i) => s + Number(i.compliance_score || 0), 0) / Math.max(inspections.length, 1),
      ),
    },
    { name: '在线接入', value: Math.round(coverage) },
    { name: '培训覆盖', value: 91 },
    { name: '整改闭环', value: 88 },
  ]

  const notices = [
    ...conferences
      .filter((c) => c.status === 'RUNNING' || c.status === 'SCHEDULED')
      .map((c) => ({
        id: String(c.id),
        kind: c.status === 'RUNNING' ? 'LIVE' : 'SCHEDULED',
        title: String(c.title),
        host: String(c.host_name),
        time: String(c.scheduled_start),
      })),
    ...inspections.slice(0, 3).map((i) => {
      const agency = FALLBACK_AGENCIES.find((a) => a.id === i.agency_id)
      return {
        id: String(i.id),
        kind: 'INSPECTION',
        title: `${agency?.agency_name || '托育点'} 督导评分已归档`,
        host: String(i.inspector_name),
        time: String(i.created_at || ''),
      }
    }),
  ]

  const [privacyBlur, watermark] = await Promise.all([isPrivacyBlurEnabled(env), isWatermarkEnabled(env)])

  return json({
    success: true,
    data: {
      kpis: {
        running,
        scheduled,
        finished,
        onlineAgencies,
        busyAgencies,
        offlineAgencies,
        liveParticipants,
        avgScore,
        occupiedRooms,
        mcuLoad,
        coverage,
        agencyTotal: agencies.length,
        enrolled: agencies.reduce((s, a) => s + Number(a.enrolled_children || 0), 0),
      },
      heatmap,
      radar,
      trend: TREND_SERIES,
      notices,
      conferences,
      agencies,
      flags: {
        FEATURE_AI_BLUR_PRIVACY: privacyBlur,
        FEATURE_DYNAMIC_WATERMARK: watermark,
      },
    },
  })
}
