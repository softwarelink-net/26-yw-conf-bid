import { type Env, FALLBACK_AGENCIES, isPrivacyBlurEnabled, json, maskPhone, queryAll, requireAuth } from '../lib'

export async function handleListAgencies(request: Request, env: Env) {
  const auth = await requireAuth(request, env)
  if (auth.error) return auth.error

  let rows = await queryAll<Record<string, unknown>>(env, 'SELECT * FROM ywconf_agencies ORDER BY street_town')
  if (!rows || !rows.length) rows = FALLBACK_AGENCIES as unknown as Record<string, unknown>[]

  if (auth.user.role === 'ROLE_INSTITUTION_USER') {
    rows = rows.filter((r) => String(r.agency_name || '').includes('稠江') || String(r.id) === 'ag-01')
  }

  const mask = await isPrivacyBlurEnabled(env)
  const data = rows.map((r) => ({
    ...r,
    contact_phone: maskPhone(String(r.contact_phone || ''), mask && auth.user.role !== 'ROLE_SUPER_ADMIN'),
  }))
  return json({ success: true, data })
}
