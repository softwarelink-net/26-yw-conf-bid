export type Role =
  | 'ROLE_SUPER_ADMIN'
  | 'ROLE_TRAINING_HOST'
  | 'ROLE_INSTITUTION_USER'
  | 'ROLE_DECISION_MAKER'

export const ALL_ROLES: Role[] = [
  'ROLE_SUPER_ADMIN',
  'ROLE_TRAINING_HOST',
  'ROLE_INSTITUTION_USER',
  'ROLE_DECISION_MAKER',
]

export const ROLE_LABELS: Record<Role, string> = {
  ROLE_SUPER_ADMIN: '妇保院系统总管',
  ROLE_TRAINING_HOST: '托育指导培训专家',
  ROLE_INSTITUTION_USER: '基层托育机构端',
  ROLE_DECISION_MAKER: '院领导 / 卫健领导',
}

export interface AuthUser {
  id: string
  username: string
  full_name: string
  org_name: string
  dept_name?: string
  role: Role
  phone?: string
}

export interface Conference {
  id: string
  conf_no: string
  title: string
  conf_type: 'EXPERT_SEMINAR' | 'SKILL_TRAINING' | 'SUPERVISION_INSPECTION' | 'EMERGENCY_DISPATCH' | string
  host_id: string
  host_name: string
  room_id?: string | null
  room_name?: string
  sip_uri?: string
  mcu_node?: string
  scheduled_start: string
  scheduled_end: string
  actual_start?: string | null
  actual_end?: string | null
  status: 'SCHEDULED' | 'RUNNING' | 'FINISHED' | 'CANCELLED' | string
  max_participants?: number
  current_participants?: number
  is_recording?: number
  record_playback_url?: string | null
}

export interface Agency {
  id: string
  agency_code: string
  agency_name: string
  street_town: string
  address: string
  principal_name: string
  contact_phone: string
  enrolled_children: number
  online_device_status: 'ONLINE' | 'OFFLINE' | 'BUSY' | string
  last_inspection_score: number
}

export interface Room {
  id: string
  room_code: string
  room_name: string
  location: string
  capacity: number
  sip_uri?: string
  mcu_node?: string
  status: 'IDLE' | 'OCCUPIED' | 'MAINTENANCE' | string
}

export interface InspectionLog {
  id: string
  agency_id: string
  agency_name?: string
  street_town?: string
  inspector_id: string
  inspector_name: string
  safety_hygiene_score: number
  infant_care_score: number
  compliance_score: number
  overall?: number
  rectification_notes?: string
  snapshot_url?: string | null
  created_at?: string
}

export interface SystemConfig {
  config_key: string
  config_value: string
  category: string
  description?: string
}

export const CONF_TYPE_LABELS: Record<string, string> = {
  EXPERT_SEMINAR: '专家研讨',
  SKILL_TRAINING: '技能示教',
  SUPERVISION_INSPECTION: '督导巡查',
  EMERGENCY_DISPATCH: '应急会商',
}

export const CONF_STATUS_LABELS: Record<string, string> = {
  SCHEDULED: '已预约',
  RUNNING: '进行中',
  FINISHED: '已结束',
  CANCELLED: '已取消',
}

export const DEVICE_STATUS_LABELS: Record<string, string> = {
  ONLINE: '在线',
  OFFLINE: '离线',
  BUSY: '连线中',
}

export const ROOM_STATUS_LABELS: Record<string, string> = {
  IDLE: '空闲',
  OCCUPIED: '占用',
  MAINTENANCE: '维保',
}
