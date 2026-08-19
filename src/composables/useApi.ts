import type { Agency, AuthUser, Conference, InspectionLog, Room, SystemConfig } from '@/types'
import {
  FALLBACK_AGENCIES,
  FALLBACK_ROOMS,
  dashboardStats,
  demoUserToken,
  filterConferences,
  listConfigs,
  listInspections,
  pushConference,
  pushInspection,
  setConfig,
} from '@/composables/fallback'

const TOKEN_KEY = 'ywconf_token'

export const DEMO_USERS: Array<AuthUser & { password: string }> = [
  {
    id: 'u-01',
    username: 'admin',
    password: 'Admin@2026',
    full_name: '系统超级管理员',
    org_name: '义乌市妇幼保健院',
    dept_name: '信息设备科',
    role: 'ROLE_SUPER_ADMIN',
    phone: '0579-98899525',
  },
  {
    id: 'u-02',
    username: 'trainer',
    password: 'Train@2026',
    full_name: '丁主任',
    org_name: '义乌市妇幼保健院',
    dept_name: '托育指导综合业务科',
    role: 'ROLE_TRAINING_HOST',
    phone: '0579-98899526',
  },
  {
    id: 'u-03',
    username: 'agency',
    password: 'Agency@2026',
    full_name: '陈老师',
    org_name: '义乌市稠江街道未来社区托育园',
    dept_name: '托育教研组',
    role: 'ROLE_INSTITUTION_USER',
    phone: '13868900001',
  },
  {
    id: 'u-04',
    username: 'leader',
    password: 'Leader@2026',
    full_name: '王院长',
    org_name: '义乌市妇幼保健院',
    dept_name: '院领导班子',
    role: 'ROLE_DECISION_MAKER',
    phone: '0579-98899520',
  },
]

function currentUser(): AuthUser | null {
  try {
    const raw = localStorage.getItem('auth')
    if (!raw) return null
    const parsed = JSON.parse(raw) as { user?: AuthUser }
    return parsed.user || null
  } catch {
    return null
  }
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = localStorage.getItem(TOKEN_KEY) || ''
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(init.headers as Record<string, string> | undefined),
  }
  if (token) headers.Authorization = `Bearer ${token}`
  const res = await fetch(path, { ...init, headers })
  const data = (await res.json().catch(() => ({}))) as T & { success?: boolean; error?: string }
  if (!res.ok || (data && data.success === false)) {
    throw new Error(data.error || `请求失败 (${res.status})`)
  }
  return data
}

export async function loginApi(username: string, password: string) {
  try {
    return await request<{ success: boolean; token: string; user: AuthUser }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    })
  } catch (err) {
    const demo = DEMO_USERS.find((u) => u.username === username && u.password === password)
    if (!demo) throw err
    const { password: _pwd, ...user } = demo
    return { success: true, token: demoUserToken(user), user }
  }
}

export async function fetchConferences(params: Record<string, string | number> = {}) {
  const q = new URLSearchParams()
  Object.entries(params).forEach(([k, v]) => {
    if (v !== '' && v !== undefined) q.set(k, String(v))
  })
  try {
    return await request<{ success: boolean; data: Conference[]; total: number; page: number; pageSize: number }>(
      `/api/conferences?${q.toString()}`,
    )
  } catch {
    return filterConferences(params)
  }
}

export async function createConference(payload: Record<string, unknown>) {
  try {
    return await request<{ success: boolean; data: Conference }>('/api/conferences', {
      method: 'POST',
      body: JSON.stringify(payload),
    })
  } catch {
    return pushConference(payload, currentUser())
  }
}

export async function fetchRooms() {
  try {
    return await request<{ success: boolean; data: Room[] }>('/api/rooms')
  } catch {
    return { success: true, data: FALLBACK_ROOMS }
  }
}

export async function fetchAgencies() {
  try {
    return await request<{ success: boolean; data: Agency[] }>('/api/agencies')
  } catch {
    return { success: true, data: FALLBACK_AGENCIES }
  }
}

export async function fetchInspections() {
  try {
    return await request<{ success: boolean; data: InspectionLog[] }>('/api/inspections')
  } catch {
    return listInspections()
  }
}

export async function createInspection(payload: Record<string, unknown>) {
  try {
    return await request<{ success: boolean; data: InspectionLog }>('/api/inspections', {
      method: 'POST',
      body: JSON.stringify(payload),
    })
  } catch {
    return pushInspection(payload, currentUser())
  }
}

export async function fetchDashboard() {
  try {
    return await request<{ success: boolean; data: Record<string, unknown> }>('/api/dashboard/stats')
  } catch {
    return dashboardStats()
  }
}

export async function fetchConfigs() {
  try {
    return await request<{ success: boolean; data: SystemConfig[] }>('/api/system/configs')
  } catch {
    return listConfigs()
  }
}

export async function updateConfig(config_key: string, config_value: string) {
  try {
    return await request('/api/system/configs', {
      method: 'POST',
      body: JSON.stringify({ config_key, config_value }),
    })
  } catch {
    return setConfig(config_key, config_value)
  }
}

export async function fetchAudit() {
  try {
    return await request<{ success: boolean; data: Array<Record<string, unknown>> }>('/api/audit')
  } catch {
    return { success: true, data: [] as Array<Record<string, unknown>> }
  }
}

export async function fetchTender() {
  return request<{ success: boolean; data: Record<string, unknown> }>('/api/tender')
}
