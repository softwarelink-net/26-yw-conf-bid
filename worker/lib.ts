export interface Env {
  Allworld: D1Database
  ASSETS?: Fetcher
  STORAGE?: R2Bucket
  SITES?: R2Bucket
  JWT_SECRET: string
  PROJECT_SLUG: string
  REPO_NAME: string
  DEPLOYMENT_HOST: string
  HOST_DOMAIN: string
  ROOT_DOMAIN: string
}

export type Role =
  | 'ROLE_SUPER_ADMIN'
  | 'ROLE_TRAINING_HOST'
  | 'ROLE_INSTITUTION_USER'
  | 'ROLE_DECISION_MAKER'

export interface AuthUser {
  id: string
  username: string
  full_name: string
  org_name: string
  dept_name?: string
  role: Role
  phone?: string
}

export const CORS_HEADERS: Record<string, string> = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
}

export const DEMO_PASSWORDS: Record<string, string> = {
  admin: 'Admin@2026',
  trainer: 'Train@2026',
  agency: 'Agency@2026',
  leader: 'Leader@2026',
}

export const MOCK_USERS: AuthUser[] = [
  {
    id: 'u-01',
    username: 'admin',
    full_name: '系统超级管理员',
    org_name: '义乌市妇幼保健院',
    dept_name: '信息设备科',
    role: 'ROLE_SUPER_ADMIN',
    phone: '0579-98899525',
  },
  {
    id: 'u-02',
    username: 'trainer',
    full_name: '丁主任',
    org_name: '义乌市妇幼保健院',
    dept_name: '托育指导综合业务科',
    role: 'ROLE_TRAINING_HOST',
    phone: '0579-98899526',
  },
  {
    id: 'u-03',
    username: 'agency',
    full_name: '陈老师',
    org_name: '义乌市稠江街道未来社区托育园',
    dept_name: '托育教研组',
    role: 'ROLE_INSTITUTION_USER',
    phone: '13868900001',
  },
  {
    id: 'u-04',
    username: 'leader',
    full_name: '王院长',
    org_name: '义乌市妇幼保健院',
    dept_name: '院领导班子',
    role: 'ROLE_DECISION_MAKER',
    phone: '0579-98899520',
  },
]

export function json(data: unknown, status = 200, extraHeaders: Record<string, string> = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      ...CORS_HEADERS,
      ...extraHeaders,
    },
  })
}

export function error(message: string, status = 400) {
  return json({ success: false, error: message }, status)
}

export async function parseBody<T = Record<string, unknown>>(request: Request): Promise<T | null> {
  try {
    return (await request.json()) as T
  } catch {
    return null
  }
}

export function getDB(env: Env): D1Database | undefined {
  return env.Allworld
}

function bytesToBase64Url(bytes: ArrayBuffer | Uint8Array) {
  const arr = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes)
  let bin = ''
  for (let i = 0; i < arr.length; i++) bin += String.fromCharCode(arr[i])
  return btoa(bin).replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_')
}

function utf8ToBase64Url(str: string) {
  return bytesToBase64Url(new TextEncoder().encode(str))
}

function base64UrlToBytes(s: string) {
  const pad = s.replace(/-/g, '+').replace(/_/g, '/')
  const padded = pad + '='.repeat((4 - (pad.length % 4)) % 4)
  const bin = atob(padded)
  const out = new Uint8Array(bin.length)
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i)
  return out
}

function base64UrlToUtf8(s: string) {
  return new TextDecoder().decode(base64UrlToBytes(s))
}

export async function signJwt(payload: Record<string, unknown>, secret: string) {
  const header = { alg: 'HS256', typ: 'JWT' }
  const h = utf8ToBase64Url(JSON.stringify(header))
  const p = utf8ToBase64Url(JSON.stringify({ ...payload, iat: Date.now(), exp: Date.now() + 8 * 3600 * 1000 }))
  const data = `${h}.${p}`
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  )
  const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(data))
  return `${data}.${bytesToBase64Url(sig)}`
}

export async function verifyJwt(token: string, secret: string) {
  if (!token) return null
  const parts = token.replace(/^Bearer\s+/i, '').split('.')
  if (parts.length !== 3) return null
  const data = `${parts[0]}.${parts[1]}`
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['verify'],
  )
  const ok = await crypto.subtle.verify('HMAC', key, base64UrlToBytes(parts[2]), new TextEncoder().encode(data))
  if (!ok) return null
  try {
    const payload = JSON.parse(base64UrlToUtf8(parts[1])) as Record<string, unknown> & { exp?: number }
    if (payload.exp && Date.now() > payload.exp) return null
    return payload
  } catch {
    return null
  }
}

export async function requireAuth(request: Request, env: Env, roles: Role[] = []) {
  const auth = request.headers.get('Authorization') || ''
  const secret = env.JWT_SECRET || 'yw-conf-bid-demo-jwt-secret-2026'
  const payload = (await verifyJwt(auth, secret)) as AuthUser | null
  if (!payload?.id) return { error: error('未授权，请先登录', 401) }
  if (roles.length && payload.role !== 'ROLE_SUPER_ADMIN' && !roles.includes(payload.role)) {
    return { error: error('权限不足', 403) }
  }
  return { user: payload }
}

export async function queryAll<T = Record<string, unknown>>(env: Env, sql: string, binds: unknown[] = []) {
  const db = getDB(env)
  if (!db) return null
  try {
    const stmt = db.prepare(sql)
    const res = binds.length ? await stmt.bind(...binds).all() : await stmt.all()
    return (res.results || []) as T[]
  } catch {
    return null
  }
}

export async function queryFirst<T = Record<string, unknown>>(env: Env, sql: string, binds: unknown[] = []) {
  const db = getDB(env)
  if (!db) return null
  try {
    const stmt = db.prepare(sql)
    return (binds.length ? await stmt.bind(...binds).first() : await stmt.first()) as T | null
  } catch {
    return null
  }
}

export async function runSql(env: Env, sql: string, binds: unknown[] = []) {
  const db = getDB(env)
  if (!db) return false
  try {
    const stmt = db.prepare(sql)
    if (binds.length) await stmt.bind(...binds).run()
    else await stmt.run()
    return true
  } catch {
    return false
  }
}

export function clientIp(request: Request) {
  return request.headers.get('CF-Connecting-IP') || request.headers.get('X-Forwarded-For') || '127.0.0.1'
}

export function newId(prefix: string) {
  return `${prefix}-${crypto.randomUUID().replace(/-/g, '').slice(0, 12)}`
}

export function nowSql() {
  return new Date().toISOString().slice(0, 19).replace('T', ' ')
}

export function maskPhone(value: string, enabled = true) {
  if (!enabled || !value) return value
  if (value.length < 7) return '****'
  return `${value.slice(0, 3)}****${value.slice(-4)}`
}

async function flagOn(env: Env, key: string, fallback = true) {
  const row = await queryFirst<{ config_value: string }>(
    env,
    'SELECT config_value FROM ywconf_system_configs WHERE config_key = ?',
    [key],
  )
  if (!row) return fallback
  return row.config_value === 'true'
}

export async function isPrivacyBlurEnabled(env: Env) {
  return flagOn(env, 'FEATURE_AI_BLUR_PRIVACY', true)
}

export async function isWatermarkEnabled(env: Env) {
  return flagOn(env, 'FEATURE_DYNAMIC_WATERMARK', true)
}

export async function writeAudit(
  env: Env,
  user: AuthUser | null | undefined,
  actionName: string,
  request: Request,
  statusCode: number,
) {
  const url = new URL(request.url)
  await runSql(
    env,
    `INSERT INTO ywconf_audit_logs (id, user_id, username, action_name, ip_address, request_uri, request_method, status_code)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      newId('aud'),
      user?.id || null,
      user?.username || 'anonymous',
      actionName,
      clientIp(request),
      url.pathname,
      request.method,
      statusCode,
    ],
  )
}

export const TENDER = {
  title: '义乌市政府采购中心关于义乌市妇幼保健院托育会议系统项目的公开招标公告',
  issuer: '义乌市妇幼保健院',
  project_no: '330782260529030000008-YWCG2026055GK',
  publish_time: '2026-08-14 02:28',
  keywords:
    '义乌市妇幼保健院, 托育会议系统, 视频会议系统采购, 医疗信息化, 浙江政府采购, 330782260529030000008-YWCG2026055GK, 金华招标',
  summary:
    '义乌市妇幼保健院公开招标托育会议系统项目，预算金额62.76万元，最高限价62.76万元，接受联合体投标，中标人需在合同签订之日起30天内完成产品交货、安装、调试、验收合格并投入试运行。投标文件提交截止时间为2026年9月7日09:30。',
  budget: 627600,
  deadline: '2026-09-07 09:30:00',
  period: '合同签订之日起 30 天内交货、安装、调试、验收并投入试运行',
  tech_points: [
    '多网段低延迟音视频协同与 MCU 调度：打通医院内网、政务专网与托育机构公网，支持 1080P/4K 高清低延时交互。',
    '托育业务定制化交互套件：集成远程示教双向互动、音视频加密录制、AI 语音纪要与在线考核打分。',
    '托育机构一键连线与智能巡查：支持全市托育点位远程巡查轮询、预置位抓拍与督导闭环工单流转。',
    '极简 Serverless 高可用架构：基于 Cloudflare Workers + D1 架构，实现多租户毫秒级调度与超低运维成本。',
  ],
  innovation: [
    '未成年人隐私智能保护与动态盲水印：在多方视讯及录播回放流中集成人脸/场景隐私保护算法，并叠加不可篡改动态追溯水印。',
    '全域托育服务视讯态势感知雷达：多维度构建全市托育机构视讯连线活跃度、培训覆盖率及督导整改达成率宏观看板。',
  ],
  ca_guide: [
    '登录浙江政府采购云平台（政采云）完成供应商注册、实名认证与电子签章绑定。',
    '申领符合国密 SM2 标准的 CA 数字证书（USB Key），安装驱动与签章控件。',
    '使用 CA 对投标文件加密签章后，于 2026 年 9 月 7 日 09:30 前完成网上递交。',
    '保留签章回执与文件哈希校验码，作为电子档案不可篡改存证。',
  ],
}

export const FALLBACK_ROOMS = [
  {
    id: 'r-01',
    room_code: 'YW-ROOM-01',
    room_name: '行政楼四楼多功能学术报告厅',
    location: '新科路C100号4F',
    capacity: 180,
    sip_uri: 'sip:hall@conf.yw-fby.cn',
    mcu_node: 'MCU-NODE-ZHEJIANG-01',
    status: 'IDLE',
  },
  {
    id: 'r-02',
    room_code: 'YW-ROOM-02',
    room_name: '托育实训示教与微格研讨室',
    location: '托育中心2F',
    capacity: 40,
    sip_uri: 'sip:training@conf.yw-fby.cn',
    mcu_node: 'MCU-NODE-ZHEJIANG-01',
    status: 'OCCUPIED',
  },
  {
    id: 'r-03',
    room_code: 'YW-ROOM-03',
    room_name: '妇幼健康远程专家多方会诊室',
    location: '门诊楼3F',
    capacity: 20,
    sip_uri: 'sip:consult@conf.yw-fby.cn',
    mcu_node: 'MCU-NODE-ZHEJIANG-01',
    status: 'IDLE',
  },
]

export const FALLBACK_AGENCIES = [
  {
    id: 'ag-01',
    agency_code: 'YW-TY-01',
    agency_name: '义乌市稠江街道未来社区托育园',
    street_town: '稠江街道',
    address: '义乌市稠江街道杨村路218号',
    principal_name: '陈老师',
    contact_phone: '13868900001',
    enrolled_children: 58,
    online_device_status: 'ONLINE',
    last_inspection_score: 98.2,
  },
  {
    id: 'ag-02',
    agency_code: 'YW-TY-02',
    agency_name: '义乌市江东街道阳光小贝托育中心',
    street_town: '江东街道',
    address: '义乌市江东街道五洲大道88号',
    principal_name: '李园长',
    contact_phone: '13868900002',
    enrolled_children: 42,
    online_device_status: 'ONLINE',
    last_inspection_score: 96.0,
  },
  {
    id: 'ag-03',
    agency_code: 'YW-TY-03',
    agency_name: '义乌市佛堂镇古镇托育示范所',
    street_town: '佛堂镇',
    address: '义乌市佛堂镇建设中路16号',
    principal_name: '赵园长',
    contact_phone: '13868900003',
    enrolled_children: 35,
    online_device_status: 'BUSY',
    last_inspection_score: 94.5,
  },
  {
    id: 'ag-04',
    agency_code: 'YW-TY-04',
    agency_name: '义乌市北苑街道童心乐托育中心',
    street_town: '北苑街道',
    address: '义乌市北苑街道望道路120号',
    principal_name: '张园长',
    contact_phone: '13868900004',
    enrolled_children: 60,
    online_device_status: 'ONLINE',
    last_inspection_score: 97.8,
  },
  {
    id: 'ag-05',
    agency_code: 'YW-TY-05',
    agency_name: '义乌市稠城街道巾帼托育园',
    street_town: '稠城街道',
    address: '义乌市稠城街道宾王路66号',
    principal_name: '周园长',
    contact_phone: '13868900005',
    enrolled_children: 72,
    online_device_status: 'ONLINE',
    last_inspection_score: 99.1,
  },
  {
    id: 'ag-06',
    agency_code: 'YW-TY-06',
    agency_name: '义乌市苏溪镇蓓蕾托育中心',
    street_town: '苏溪镇',
    address: '义乌市苏溪镇苏溪大道39号',
    principal_name: '吴园长',
    contact_phone: '13868900006',
    enrolled_children: 31,
    online_device_status: 'OFFLINE',
    last_inspection_score: 92.4,
  },
  {
    id: 'ag-07',
    agency_code: 'YW-TY-07',
    agency_name: '义乌市后宅街道爱心托育园',
    street_town: '后宅街道',
    address: '义乌市后宅街道机场路15号',
    principal_name: '黄老师',
    contact_phone: '13868900007',
    enrolled_children: 46,
    online_device_status: 'ONLINE',
    last_inspection_score: 95.6,
  },
  {
    id: 'ag-08',
    agency_code: 'YW-TY-08',
    agency_name: '义乌市上溪镇阳光托育点',
    street_town: '上溪镇',
    address: '义乌市上溪镇振兴路8号',
    principal_name: '徐园长',
    contact_phone: '13868900008',
    enrolled_children: 28,
    online_device_status: 'BUSY',
    last_inspection_score: 93.8,
  },
]

export const YIWU_LAYOUT = [
  { id: 'ag-05', name: '稠城街道', left: '48%', top: '46%' },
  { id: 'ag-01', name: '稠江街道', left: '42%', top: '62%' },
  { id: 'ag-02', name: '江东街道', left: '64%', top: '48%' },
  { id: 'ag-04', name: '北苑街道', left: '50%', top: '30%' },
  { id: 'ag-07', name: '后宅街道', left: '34%', top: '28%' },
  { id: 'ag-03', name: '佛堂镇', left: '44%', top: '78%' },
  { id: 'ag-06', name: '苏溪镇', left: '62%', top: '22%' },
  { id: 'ag-08', name: '上溪镇', left: '26%', top: '52%' },
]

export const FALLBACK_CONFERENCES = [
  {
    id: 'c-2026-001',
    conf_no: 'CONF2026081401',
    title: '2026年三季度全市托育机构保育急救技能线上标准化示教培训',
    conf_type: 'SKILL_TRAINING',
    host_id: 'u-02',
    host_name: '丁主任',
    room_id: 'r-02',
    scheduled_start: '2026-08-14 09:00:00',
    scheduled_end: '2026-08-14 11:30:00',
    actual_start: '2026-08-14 08:55:00',
    actual_end: null,
    status: 'RUNNING',
    max_participants: 50,
    current_participants: 28,
    is_recording: 1,
    record_playback_url: 'https://26-yw-conf-bid-assets.softwarelink.net/vod/rec_20260814_01.mp4',
  },
  {
    id: 'c-2026-002',
    conf_no: 'CONF2026081402',
    title: '义乌市托育机构卫生保健与膳食营养专家联合研讨会',
    conf_type: 'EXPERT_SEMINAR',
    host_id: 'u-02',
    host_name: '丁主任',
    room_id: 'r-01',
    scheduled_start: '2026-08-18 14:00:00',
    scheduled_end: '2026-08-18 16:30:00',
    actual_start: null,
    actual_end: null,
    status: 'SCHEDULED',
    max_participants: 180,
    current_participants: 0,
    is_recording: 1,
    record_playback_url: null,
  },
  {
    id: 'c-2026-003',
    conf_no: 'CONF2026081103',
    title: '稠江/江东街道托育点远程督导巡查连线',
    conf_type: 'SUPERVISION_INSPECTION',
    host_id: 'u-02',
    host_name: '丁主任',
    room_id: 'r-03',
    scheduled_start: '2026-08-11 09:30:00',
    scheduled_end: '2026-08-11 11:00:00',
    actual_start: '2026-08-11 09:28:00',
    actual_end: '2026-08-11 10:52:00',
    status: 'FINISHED',
    max_participants: 20,
    current_participants: 12,
    is_recording: 1,
    record_playback_url: 'https://26-yw-conf-bid-assets.softwarelink.net/vod/rec_20260811_03.mp4',
  },
  {
    id: 'c-2026-004',
    conf_no: 'CONF2026081904',
    title: '婴幼儿突发窒息应急处置多方会商',
    conf_type: 'EMERGENCY_DISPATCH',
    host_id: 'u-01',
    host_name: '系统超级管理员',
    room_id: 'r-03',
    scheduled_start: '2026-08-19 08:30:00',
    scheduled_end: '2026-08-19 09:30:00',
    actual_start: null,
    actual_end: null,
    status: 'SCHEDULED',
    max_participants: 20,
    current_participants: 0,
    is_recording: 1,
    record_playback_url: null,
  },
  {
    id: 'c-2026-005',
    conf_no: 'CONF2026080705',
    title: '托育从业人员职业素养与家园沟通标准化示教',
    conf_type: 'SKILL_TRAINING',
    host_id: 'u-02',
    host_name: '丁主任',
    room_id: 'r-02',
    scheduled_start: '2026-08-07 14:00:00',
    scheduled_end: '2026-08-07 16:00:00',
    actual_start: '2026-08-07 13:58:00',
    actual_end: '2026-08-07 16:04:00',
    status: 'FINISHED',
    max_participants: 50,
    current_participants: 36,
    is_recording: 1,
    record_playback_url: 'https://26-yw-conf-bid-assets.softwarelink.net/vod/rec_20260807_05.mp4',
  },
]

export const FALLBACK_INSPECTIONS = [
  {
    id: 'ins-01',
    agency_id: 'ag-01',
    inspector_id: 'u-02',
    inspector_name: '丁主任',
    safety_hygiene_score: 98.0,
    infant_care_score: 99.0,
    compliance_score: 97.5,
    rectification_notes: '晨检记录与消毒记录完整规范，活动室防撞软包维护良好。',
    snapshot_url: 'https://26-yw-conf-bid-assets.softwarelink.net/snapshots/insp_01.jpg',
    created_at: '2026-08-11 10:42:00',
  },
  {
    id: 'ins-02',
    agency_id: 'ag-02',
    inspector_id: 'u-02',
    inspector_name: '丁主任',
    safety_hygiene_score: 95.0,
    infant_care_score: 96.5,
    compliance_score: 96.5,
    rectification_notes: '膳食留样台账规范，建议补充午睡巡视电子化记录。',
    snapshot_url: 'https://26-yw-conf-bid-assets.softwarelink.net/snapshots/insp_02.jpg',
    created_at: '2026-08-11 11:18:00',
  },
  {
    id: 'ins-03',
    agency_id: 'ag-03',
    inspector_id: 'u-02',
    inspector_name: '丁主任',
    safety_hygiene_score: 93.0,
    infant_care_score: 95.0,
    compliance_score: 95.5,
    rectification_notes: '户外活动区防晒棚需加固，请于7日内完成整改闭环。',
    snapshot_url: 'https://26-yw-conf-bid-assets.softwarelink.net/snapshots/insp_03.jpg',
    created_at: '2026-08-12 15:06:00',
  },
  {
    id: 'ins-04',
    agency_id: 'ag-04',
    inspector_id: 'u-02',
    inspector_name: '丁主任',
    safety_hygiene_score: 97.0,
    infant_care_score: 98.5,
    compliance_score: 97.8,
    rectification_notes: '保育员持证上岗齐全，应急演练记录完整。',
    snapshot_url: 'https://26-yw-conf-bid-assets.softwarelink.net/snapshots/insp_04.jpg',
    created_at: '2026-08-13 09:22:00',
  },
  {
    id: 'ins-05',
    agency_id: 'ag-06',
    inspector_id: 'u-02',
    inspector_name: '丁主任',
    safety_hygiene_score: 90.5,
    infant_care_score: 93.0,
    compliance_score: 93.6,
    rectification_notes: '终端离线超过4小时，请尽快恢复专网链路并补传巡检抓拍。',
    snapshot_url: 'https://26-yw-conf-bid-assets.softwarelink.net/snapshots/insp_06.jpg',
    created_at: '2026-08-16 16:40:00',
  },
]

export const FALLBACK_CONFIGS = [
  {
    config_key: 'FEATURE_AI_BLUR_PRIVACY',
    config_value: 'true',
    category: 'FEATURE_FLAG',
    description: '是否开启托育机构音视频流未成年人面部与敏感背景智能脱敏打码',
  },
  {
    config_key: 'FEATURE_DYNAMIC_WATERMARK',
    config_value: 'true',
    category: 'SECURITY',
    description: '视讯会议与录播回放是否强制叠加观看人员工号与时间戳盲水印',
  },
  {
    config_key: 'MAX_CONCURRENT_MCU_STREAMS',
    config_value: '64',
    category: 'MEDIA',
    description: '单台边缘 MCU 支持的最大并发高清互动流路数',
  },
  {
    config_key: 'SLA_DELIVERY_DEADLINE_DAYS',
    config_value: '30',
    category: 'WORKFLOW',
    description: '系统交货安装调试试运行严格限定周期（天）',
  },
]

export const TREND_SERIES = [
  { d: '08-11', trainees: 186, minutes: 92 },
  { d: '08-12', trainees: 142, minutes: 68 },
  { d: '08-13', trainees: 210, minutes: 118 },
  { d: '08-14', trainees: 268, minutes: 150 },
  { d: '08-15', trainees: 198, minutes: 96 },
  { d: '08-16', trainees: 224, minutes: 132 },
  { d: '08-17', trainees: 176, minutes: 84 },
  { d: '08-18', trainees: 248, minutes: 140 },
]
