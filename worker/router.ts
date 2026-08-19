import type { Env } from './lib'
import { CORS_HEADERS, json } from './lib'
import { handleLogin, handleMe } from './handlers/auth'
import { handleCreateConference, handleListConferences, handleListRooms } from './handlers/conferences'
import { handleListAgencies } from './handlers/agencies'
import { handleCreateInspection, handleListInspections } from './handlers/inspections'
import { handleDashboard } from './handlers/dashboard'
import { handleAuditLogs, handleConfigs, handleUpdateConfig } from './handlers/system'
import { handleHealth, handleTender } from './handlers/tender'

export async function handleApi(request: Request, env: Env): Promise<Response> {
  const url = new URL(request.url)
  const path = url.pathname.replace(/\/$/, '') || '/'
  const method = request.method.toUpperCase()

  if (method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: CORS_HEADERS })
  }

  if (path === '/api/health' && method === 'GET') return handleHealth(env)
  if (path === '/api/tender' && method === 'GET') return handleTender()
  if (path === '/api/auth/login' && method === 'POST') return handleLogin(request, env)
  if (path === '/api/auth/me' && method === 'GET') return handleMe(request, env)
  if (path === '/api/conferences' && method === 'GET') return handleListConferences(request, env)
  if (path === '/api/conferences' && method === 'POST') return handleCreateConference(request, env)
  if (path === '/api/rooms' && method === 'GET') return handleListRooms(request, env)
  if (path === '/api/agencies' && method === 'GET') return handleListAgencies(request, env)
  if (path === '/api/inspections' && method === 'GET') return handleListInspections(request, env)
  if (path === '/api/inspections' && method === 'POST') return handleCreateInspection(request, env)
  if (path === '/api/dashboard/stats' && method === 'GET') return handleDashboard(request, env)
  if (path === '/api/system/configs' && method === 'GET') return handleConfigs(request, env)
  if (path === '/api/system/configs' && (method === 'POST' || method === 'PATCH')) {
    return handleUpdateConfig(request, env)
  }
  if (path === '/api/audit' && method === 'GET') return handleAuditLogs(request, env)

  return json({ success: false, error: 'Not Found' }, 404)
}
