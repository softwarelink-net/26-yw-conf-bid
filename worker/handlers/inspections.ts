import {
  type Env,
  FALLBACK_AGENCIES,
  FALLBACK_INSPECTIONS,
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

function withAgencyName(rows: Array<Record<string, unknown>>) {
  return rows.map((r) => {
    const agency = FALLBACK_AGENCIES.find((a) => a.id === r.agency_id)
    return {
      ...r,
      agency_name: r.agency_name || agency?.agency_name,
      street_town: r.street_town || agency?.street_town,
      overall:
        Math.round(
          ((Number(r.safety_hygiene_score) + Number(r.infant_care_score) + Number(r.compliance_score)) / 3) * 10,
        ) / 10,
    }
  })
}

export async function handleListInspections(request: Request, env: Env) {
  const auth = await requireAuth(request, env)
  if (auth.error) return auth.error

  let rows = await queryAll<Record<string, unknown>>(
    env,
    `SELECT i.*, a.agency_name, a.street_town
     FROM ywconf_inspection_logs i
     LEFT JOIN ywconf_agencies a ON a.id = i.agency_id
     ORDER BY i.created_at DESC`,
  )
  if (!rows || !rows.length) rows = FALLBACK_INSPECTIONS as unknown as Record<string, unknown>[]
  return json({ success: true, data: withAgencyName(rows) })
}

export async function handleCreateInspection(request: Request, env: Env) {
  const auth = await requireAuth(request, env, ['ROLE_SUPER_ADMIN', 'ROLE_TRAINING_HOST', 'ROLE_INSTITUTION_USER'])
  if (auth.error) return auth.error

  const body = await parseBody<{
    agency_id?: string
    safety_hygiene_score?: number
    infant_care_score?: number
    compliance_score?: number
    rectification_notes?: string
    snapshot_url?: string
  }>(request)

  if (!body?.agency_id) return error('请选择托育机构')
  const safety = Number(body.safety_hygiene_score)
  const care = Number(body.infant_care_score)
  const compliance = Number(body.compliance_score)
  if ([safety, care, compliance].some((n) => Number.isNaN(n) || n < 0 || n > 100)) {
    return error('请填写 0-100 的三项评分')
  }

  const id = newId('ins')
  const snapshot =
    body.snapshot_url || `https://26-yw-conf-bid-assets.softwarelink.net/snapshots/${id}.jpg`
  const notes = body.rectification_notes || '远程视讯巡查已完成，现场秩序总体规范。'

  const ok = await runSql(
    env,
    `INSERT INTO ywconf_inspection_logs
      (id, agency_id, inspector_id, inspector_name, safety_hygiene_score, infant_care_score, compliance_score, rectification_notes, snapshot_url)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [id, body.agency_id, auth.user.id, auth.user.full_name, safety, care, compliance, notes, snapshot],
  )

  await writeAudit(env, auth.user, 'SUBMIT_INSPECTION', request, 200)
  return json({
    success: true,
    data: {
      id,
      agency_id: body.agency_id,
      inspector_id: auth.user.id,
      inspector_name: auth.user.full_name,
      safety_hygiene_score: safety,
      infant_care_score: care,
      compliance_score: compliance,
      rectification_notes: notes,
      snapshot_url: snapshot,
      created_at: nowSql(),
      persisted: ok,
    },
  })
}
