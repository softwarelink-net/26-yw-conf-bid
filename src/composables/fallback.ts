import type { Agency, AuthUser, Conference, InspectionLog, Room, SystemConfig } from '@/types'

export const FALLBACK_ROOMS: Room[] = [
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

export const FALLBACK_AGENCIES: Agency[] = [
  {
    id: 'ag-01',
    agency_code: 'YW-TY-01',
    agency_name: '义乌市稠江街道未来社区托育园',
    street_town: '稠江街道',
    address: '义乌市稠江街道杨村路218号',
    principal_name: '陈老师',
    contact_phone: '138****0001',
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
    contact_phone: '138****0002',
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
    contact_phone: '138****0003',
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
    contact_phone: '138****0004',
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
    contact_phone: '138****0005',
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
    contact_phone: '138****0006',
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
    contact_phone: '138****0007',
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
    contact_phone: '138****0008',
    enrolled_children: 28,
    online_device_status: 'BUSY',
    last_inspection_score: 93.8,
  },
]

export const FALLBACK_CONFERENCES: Conference[] = [
  {
    id: 'c-2026-001',
    conf_no: 'CONF2026081401',
    title: '2026年三季度全市托育机构保育急救技能线上标准化示教培训',
    conf_type: 'SKILL_TRAINING',
    host_id: 'u-02',
    host_name: '丁主任',
    room_id: 'r-02',
    room_name: '托育实训示教与微格研讨室',
    sip_uri: 'sip:training@conf.yw-fby.cn',
    mcu_node: 'MCU-NODE-ZHEJIANG-01',
    scheduled_start: '2026-08-14 09:00:00',
    scheduled_end: '2026-08-14 11:30:00',
    actual_start: '2026-08-14 08:55:00',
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
    room_name: '行政楼四楼多功能学术报告厅',
    sip_uri: 'sip:hall@conf.yw-fby.cn',
    mcu_node: 'MCU-NODE-ZHEJIANG-01',
    scheduled_start: '2026-08-18 14:00:00',
    scheduled_end: '2026-08-18 16:30:00',
    status: 'SCHEDULED',
    max_participants: 180,
    current_participants: 0,
    is_recording: 1,
  },
  {
    id: 'c-2026-003',
    conf_no: 'CONF2026081103',
    title: '稠江/江东街道托育点远程督导巡查连线',
    conf_type: 'SUPERVISION_INSPECTION',
    host_id: 'u-02',
    host_name: '丁主任',
    room_id: 'r-03',
    room_name: '妇幼健康远程专家多方会诊室',
    sip_uri: 'sip:consult@conf.yw-fby.cn',
    mcu_node: 'MCU-NODE-ZHEJIANG-01',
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
    room_name: '妇幼健康远程专家多方会诊室',
    scheduled_start: '2026-08-19 08:30:00',
    scheduled_end: '2026-08-19 09:30:00',
    status: 'SCHEDULED',
    max_participants: 20,
    current_participants: 0,
    is_recording: 1,
  },
  {
    id: 'c-2026-005',
    conf_no: 'CONF2026080705',
    title: '托育从业人员职业素养与家园沟通标准化示教',
    conf_type: 'SKILL_TRAINING',
    host_id: 'u-02',
    host_name: '丁主任',
    room_id: 'r-02',
    room_name: '托育实训示教与微格研讨室',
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

export const FALLBACK_INSPECTIONS: InspectionLog[] = [
  {
    id: 'ins-01',
    agency_id: 'ag-01',
    agency_name: '义乌市稠江街道未来社区托育园',
    street_town: '稠江街道',
    inspector_id: 'u-02',
    inspector_name: '丁主任',
    safety_hygiene_score: 98,
    infant_care_score: 99,
    compliance_score: 97.5,
    overall: 98.2,
    rectification_notes: '晨检记录与消毒记录完整规范，活动室防撞软包维护良好。',
    created_at: '2026-08-11 10:42:00',
  },
  {
    id: 'ins-02',
    agency_id: 'ag-02',
    agency_name: '义乌市江东街道阳光小贝托育中心',
    street_town: '江东街道',
    inspector_id: 'u-02',
    inspector_name: '丁主任',
    safety_hygiene_score: 95,
    infant_care_score: 96.5,
    compliance_score: 96.5,
    overall: 96,
    rectification_notes: '膳食留样台账规范，建议补充午睡巡视电子化记录。',
    created_at: '2026-08-11 11:18:00',
  },
  {
    id: 'ins-03',
    agency_id: 'ag-03',
    agency_name: '义乌市佛堂镇古镇托育示范所',
    street_town: '佛堂镇',
    inspector_id: 'u-02',
    inspector_name: '丁主任',
    safety_hygiene_score: 93,
    infant_care_score: 95,
    compliance_score: 95.5,
    overall: 94.5,
    rectification_notes: '户外活动区防晒棚需加固，请于7日内完成整改闭环。',
    created_at: '2026-08-12 15:06:00',
  },
  {
    id: 'ins-04',
    agency_id: 'ag-04',
    agency_name: '义乌市北苑街道童心乐托育中心',
    street_town: '北苑街道',
    inspector_id: 'u-02',
    inspector_name: '丁主任',
    safety_hygiene_score: 97,
    infant_care_score: 98.5,
    compliance_score: 97.8,
    overall: 97.8,
    rectification_notes: '保育员持证上岗齐全，应急演练记录完整。',
    created_at: '2026-08-13 09:22:00',
  },
  {
    id: 'ins-05',
    agency_id: 'ag-06',
    agency_name: '义乌市苏溪镇蓓蕾托育中心',
    street_town: '苏溪镇',
    inspector_id: 'u-02',
    inspector_name: '丁主任',
    safety_hygiene_score: 90.5,
    infant_care_score: 93,
    compliance_score: 93.6,
    overall: 92.4,
    rectification_notes: '终端离线超过4小时，请尽快恢复专网链路并补传巡检抓拍。',
    created_at: '2026-08-16 16:40:00',
  },
]

export const FALLBACK_CONFIGS: SystemConfig[] = [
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

const extraConferences: Conference[] = []
const extraInspections: InspectionLog[] = []
const configOverrides: Record<string, string> = {}

export function demoUserToken(user: AuthUser) {
  const payload = btoa(unescape(encodeURIComponent(JSON.stringify(user))))
  return `demo.${payload}`
}

export function filterConferences(params: Record<string, string | number> = {}) {
  const status = String(params.status || '')
  const confType = String(params.type || '')
  const page = Math.max(1, Number(params.page || 1))
  const pageSize = Math.min(50, Math.max(5, Number(params.pageSize || 10)))
  let rows = [...extraConferences, ...FALLBACK_CONFERENCES]
  if (status) rows = rows.filter((r) => r.status === status)
  if (confType) rows = rows.filter((r) => r.conf_type === confType)
  const total = rows.length
  const data = rows.slice((page - 1) * pageSize, (page - 1) * pageSize + pageSize)
  return { success: true as const, data, total, page, pageSize }
}

export function pushConference(payload: Record<string, unknown>, user: AuthUser | null) {
  const item: Conference = {
    id: `c-local-${Date.now()}`,
    conf_no: `CONF${Date.now()}`,
    title: String(payload.title || '未命名会议'),
    conf_type: String(payload.conf_type || 'SKILL_TRAINING'),
    host_id: user?.id || 'u-02',
    host_name: user?.full_name || '丁主任',
    room_id: String(payload.room_id || 'r-02'),
    room_name: FALLBACK_ROOMS.find((r) => r.id === payload.room_id)?.room_name,
    scheduled_start: String(payload.scheduled_start || ''),
    scheduled_end: String(payload.scheduled_end || ''),
    status: 'SCHEDULED',
    max_participants: Number(payload.max_participants || 50),
    current_participants: 0,
    is_recording: 1,
    mcu_node: 'MCU-NODE-ZHEJIANG-01',
  }
  extraConferences.unshift(item)
  return { success: true as const, data: item }
}

export function pushInspection(payload: Record<string, unknown>, user: AuthUser | null) {
  const agency = FALLBACK_AGENCIES.find((a) => a.id === payload.agency_id)
  const safety = Number(payload.safety_hygiene_score || 0)
  const care = Number(payload.infant_care_score || 0)
  const compliance = Number(payload.compliance_score || 0)
  const item: InspectionLog = {
    id: `ins-local-${Date.now()}`,
    agency_id: String(payload.agency_id || ''),
    agency_name: agency?.agency_name,
    street_town: agency?.street_town,
    inspector_id: user?.id || 'u-02',
    inspector_name: user?.full_name || '丁主任',
    safety_hygiene_score: safety,
    infant_care_score: care,
    compliance_score: compliance,
    overall: Math.round(((safety + care + compliance) / 3) * 10) / 10,
    rectification_notes: String(payload.rectification_notes || '远程视讯巡查已完成。'),
    created_at: new Date().toISOString().slice(0, 19).replace('T', ' '),
  }
  extraInspections.unshift(item)
  return { success: true as const, data: item }
}

export function listInspections() {
  return { success: true as const, data: [...extraInspections, ...FALLBACK_INSPECTIONS] }
}

export function listConfigs() {
  const data = FALLBACK_CONFIGS.map((c) => ({
    ...c,
    config_value: configOverrides[c.config_key] ?? c.config_value,
  }))
  return { success: true as const, data }
}

export function setConfig(key: string, value: string) {
  configOverrides[key] = value
  return { success: true as const }
}

export function dashboardStats() {
  const agencies = FALLBACK_AGENCIES
  const conferences = [...extraConferences, ...FALLBACK_CONFERENCES]
  const running = conferences.filter((c) => c.status === 'RUNNING').length
  const scheduled = conferences.filter((c) => c.status === 'SCHEDULED').length
  const finished = conferences.filter((c) => c.status === 'FINISHED').length
  const onlineAgencies = agencies.filter((a) => a.online_device_status === 'ONLINE').length
  return {
    success: true as const,
    data: {
      kpis: {
        running,
        scheduled,
        finished,
        onlineAgencies,
        busyAgencies: agencies.filter((a) => a.online_device_status === 'BUSY').length,
        offlineAgencies: agencies.filter((a) => a.online_device_status === 'OFFLINE').length,
        liveParticipants: 28,
        avgScore: 95.9,
        occupiedRooms: 1,
        mcuLoad: 43.8,
        coverage: 62.5,
        agencyTotal: agencies.length,
        enrolled: agencies.reduce((s, a) => s + a.enrolled_children, 0),
      },
      heatmap: [
        { id: 'ag-05', name: '稠城街道', left: '48%', top: '46%', score: 99.1, children: 72, status: 'ONLINE' },
        { id: 'ag-01', name: '稠江街道', left: '42%', top: '62%', score: 98.2, children: 58, status: 'ONLINE' },
        { id: 'ag-02', name: '江东街道', left: '64%', top: '48%', score: 96.0, children: 42, status: 'ONLINE' },
        { id: 'ag-04', name: '北苑街道', left: '50%', top: '30%', score: 97.8, children: 60, status: 'ONLINE' },
        { id: 'ag-07', name: '后宅街道', left: '34%', top: '28%', score: 95.6, children: 46, status: 'ONLINE' },
        { id: 'ag-03', name: '佛堂镇', left: '44%', top: '78%', score: 94.5, children: 35, status: 'BUSY' },
        { id: 'ag-06', name: '苏溪镇', left: '62%', top: '22%', score: 92.4, children: 31, status: 'OFFLINE' },
        { id: 'ag-08', name: '上溪镇', left: '26%', top: '52%', score: 93.8, children: 28, status: 'BUSY' },
      ],
      radar: [
        { name: '安全卫生', value: 95 },
        { name: '婴幼儿照护', value: 96 },
        { name: '合规管理', value: 96 },
        { name: '在线接入', value: 63 },
        { name: '培训覆盖', value: 91 },
        { name: '整改闭环', value: 88 },
      ],
      trend: [
        { d: '08-11', trainees: 186, minutes: 92 },
        { d: '08-12', trainees: 142, minutes: 68 },
        { d: '08-13', trainees: 210, minutes: 118 },
        { d: '08-14', trainees: 268, minutes: 150 },
        { d: '08-15', trainees: 198, minutes: 96 },
        { d: '08-16', trainees: 224, minutes: 132 },
        { d: '08-17', trainees: 176, minutes: 84 },
        { d: '08-18', trainees: 248, minutes: 140 },
      ],
      notices: conferences
        .filter((c) => c.status === 'RUNNING' || c.status === 'SCHEDULED')
        .map((c) => ({
          id: c.id,
          kind: c.status === 'RUNNING' ? 'LIVE' : 'SCHEDULED',
          title: c.title,
          host: c.host_name,
          time: c.scheduled_start,
        })),
      conferences,
      agencies,
      flags: {
        FEATURE_AI_BLUR_PRIVACY: (configOverrides.FEATURE_AI_BLUR_PRIVACY ?? 'true') === 'true',
        FEATURE_DYNAMIC_WATERMARK: (configOverrides.FEATURE_DYNAMIC_WATERMARK ?? 'true') === 'true',
      },
    },
  }
}
