-- 1. 用户与托育机构接入人员表 (Users)
CREATE TABLE IF NOT EXISTS ywconf_users (
    id TEXT PRIMARY KEY,
    username TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    full_name TEXT NOT NULL,
    org_name TEXT NOT NULL,
    dept_name TEXT NOT NULL,
    role TEXT NOT NULL CHECK(role IN ('ROLE_SUPER_ADMIN', 'ROLE_TRAINING_HOST', 'ROLE_INSTITUTION_USER', 'ROLE_DECISION_MAKER')),
    phone TEXT,
    status INTEGER DEFAULT 1,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 2. 系统全局配置与 Feature Flags (System Configs)
CREATE TABLE IF NOT EXISTS ywconf_system_configs (
    config_key TEXT PRIMARY KEY,
    config_value TEXT NOT NULL,
    category TEXT NOT NULL,
    description TEXT,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 3. 会议室与终端资产表 (Meeting Rooms & Endpoints)
CREATE TABLE IF NOT EXISTS ywconf_rooms (
    id TEXT PRIMARY KEY,
    room_code TEXT NOT NULL UNIQUE, -- 如 YW-ROOM-01 (学术报告厅)
    room_name TEXT NOT NULL,
    location TEXT NOT NULL,         -- 院本部新科路C100号 / 托育分中心
    capacity INTEGER NOT NULL,
    sip_uri TEXT,
    mcu_node TEXT DEFAULT 'MCU-NODE-ZHEJIANG-01',
    status TEXT DEFAULT 'IDLE' CHECK(status IN ('IDLE', 'OCCUPIED', 'MAINTENANCE')),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 4. 托育会议与培训调度主表 (Conferences & Trainings)
CREATE TABLE IF NOT EXISTS ywconf_conferences (
    id TEXT PRIMARY KEY,
    conf_no TEXT NOT NULL UNIQUE,
    title TEXT NOT NULL,
    conf_type TEXT NOT NULL CHECK(conf_type IN ('EXPERT_SEMINAR', 'SKILL_TRAINING', 'SUPERVISION_INSPECTION', 'EMERGENCY_DISPATCH')),
    host_id TEXT NOT NULL,
    host_name TEXT NOT NULL,
    room_id TEXT,
    scheduled_start DATETIME NOT NULL,
    scheduled_end DATETIME NOT NULL,
    actual_start DATETIME,
    actual_end DATETIME,
    status TEXT DEFAULT 'SCHEDULED' CHECK(status IN ('SCHEDULED', 'RUNNING', 'FINISHED', 'CANCELLED')),
    max_participants INTEGER DEFAULT 50,
    current_participants INTEGER DEFAULT 0,
    is_recording INTEGER DEFAULT 1,
    record_playback_url TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(room_id) REFERENCES ywconf_rooms(id)
);

-- 5. 托育机构档案与督导巡查记录表 (Childcare Agencies & Supervisions)
CREATE TABLE IF NOT EXISTS ywconf_agencies (
    id TEXT PRIMARY KEY,
    agency_code TEXT NOT NULL UNIQUE,
    agency_name TEXT NOT NULL,
    street_town TEXT NOT NULL,      -- 稠城街道, 稠江街道, 江东街道, 北苑街道, 佛堂镇, 苏溪镇
    address TEXT NOT NULL,
    principal_name TEXT NOT NULL,
    contact_phone TEXT NOT NULL,
    enrolled_children INTEGER DEFAULT 0,
    online_device_status TEXT DEFAULT 'ONLINE' CHECK(online_device_status IN ('ONLINE', 'OFFLINE', 'BUSY')),
    last_inspection_score REAL DEFAULT 96.5,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 6. 督导巡检评分工单表 (Inspection Logs)
CREATE TABLE IF NOT EXISTS ywconf_inspection_logs (
    id TEXT PRIMARY KEY,
    agency_id TEXT NOT NULL,
    inspector_id TEXT NOT NULL,
    inspector_name TEXT NOT NULL,
    safety_hygiene_score REAL NOT NULL,
    infant_care_score REAL NOT NULL,
    compliance_score REAL NOT NULL,
    rectification_notes TEXT,
    snapshot_url TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(agency_id) REFERENCES ywconf_agencies(id)
);

-- 7. 信创安全审计日志表 (Security Audit Logs)
CREATE TABLE IF NOT EXISTS ywconf_audit_logs (
    id TEXT PRIMARY KEY,
    user_id TEXT,
    username TEXT,
    action_name TEXT NOT NULL,
    ip_address TEXT,
    request_uri TEXT,
    request_method TEXT,
    status_code INTEGER,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- ==============================================================================
-- 种子数据初始化 (Seed Data)
-- ==============================================================================

-- 注入演示用户
INSERT OR REPLACE INTO ywconf_users (id, username, password_hash, full_name, org_name, dept_name, role, phone) VALUES
('u-01', 'admin', 'e10adc3949ba59abbe56e057f20f883e', '系统超级管理员', '义乌市妇幼保健院', '信息设备科', 'ROLE_SUPER_ADMIN', '0579-98899525'),
('u-02', 'trainer', 'e10adc3949ba59abbe56e057f20f883e', '丁主任', '义乌市妇幼保健院', '托育指导综合业务科', 'ROLE_TRAINING_HOST', '0579-98899526'),
('u-03', 'agency', 'e10adc3949ba59abbe56e057f20f883e', '陈老师', '义乌市稠江街道未来社区托育园', '托育教研组', 'ROLE_INSTITUTION_USER', '13868900001'),
('u-04', 'leader', 'e10adc3949ba59abbe56e057f20f883e', '王院长', '义乌市妇幼保健院', '院领导班子', 'ROLE_DECISION_MAKER', '0579-98899520');

-- 注入 Feature Flags 与全局配置
INSERT OR REPLACE INTO ywconf_system_configs (config_key, config_value, category, description) VALUES
('FEATURE_AI_BLUR_PRIVACY', 'true', 'FEATURE_FLAG', '是否开启托育机构音视频流未成年人面部与敏感背景智能脱敏打码'),
('FEATURE_DYNAMIC_WATERMARK', 'true', 'SECURITY', '视讯会议与录播回放是否强制叠加观看人员工号与时间戳盲水印'),
('MAX_CONCURRENT_MCU_STREAMS', '64', 'MEDIA', '单台边缘 MCU 支持的最大并发高清互动流路数'),
('SLA_DELIVERY_DEADLINE_DAYS', '30', 'WORKFLOW', '系统交货安装调试试运行严格限定周期（天）');

-- 注入会议室硬件资产
INSERT OR REPLACE INTO ywconf_rooms (id, room_code, room_name, location, capacity, sip_uri, status) VALUES
('r-01', 'YW-ROOM-01', '行政楼四楼多功能学术报告厅', '新科路C100号4F', 180, 'sip:hall@conf.yw-fby.cn', 'IDLE'),
('r-02', 'YW-ROOM-02', '托育实训示教与微格研讨室', '托育中心2F', 40, 'sip:training@conf.yw-fby.cn', 'OCCUPIED'),
('r-03', 'YW-ROOM-03', '妇幼健康远程专家多方会诊室', '门诊楼3F', 20, 'sip:consult@conf.yw-fby.cn', 'IDLE');

-- 注入全市典型托育机构数据
INSERT OR REPLACE INTO ywconf_agencies (id, agency_code, agency_name, street_town, address, principal_name, contact_phone, enrolled_children, online_device_status, last_inspection_score) VALUES
('ag-01', 'YW-TY-01', '义乌市稠江街道未来社区托育园', '稠江街道', '义乌市稠江街道杨村路218号', '陈老师', '13868900001', 58, 'ONLINE', 98.2),
('ag-02', 'YW-TY-02', '义乌市江东街道阳光小贝托育中心', '江东街道', '义乌市江东街道五洲大道88号', '李园长', '13868900002', 42, 'ONLINE', 96.0),
('ag-03', 'YW-TY-03', '义乌市佛堂镇古镇托育示范所', '佛堂镇', '义乌市佛堂镇建设中路16号', '赵园长', '13868900003', 35, 'BUSY', 94.5),
('ag-04', 'YW-TY-04', '义乌市北苑街道童心乐托育中心', '北苑街道', '义乌市北苑街道望道路120号', '张园长', '13868900004', 60, 'ONLINE', 97.8),
('ag-05', 'YW-TY-05', '义乌市稠城街道巾帼托育园', '稠城街道', '义乌市稠城街道宾王路66号', '周园长', '13868900005', 72, 'ONLINE', 99.1),
('ag-06', 'YW-TY-06', '义乌市苏溪镇蓓蕾托育中心', '苏溪镇', '义乌市苏溪镇苏溪大道39号', '吴园长', '13868900006', 31, 'OFFLINE', 92.4),
('ag-07', 'YW-TY-07', '义乌市后宅街道爱心托育园', '后宅街道', '义乌市后宅街道机场路15号', '黄老师', '13868900007', 46, 'ONLINE', 95.6),
('ag-08', 'YW-TY-08', '义乌市上溪镇阳光托育点', '上溪镇', '义乌市上溪镇振兴路8号', '徐园长', '13868900008', 28, 'BUSY', 93.8);

-- 注入会议与示教记录
INSERT OR REPLACE INTO ywconf_conferences (id, conf_no, title, conf_type, host_id, host_name, room_id, scheduled_start, scheduled_end, actual_start, status, current_participants, record_playback_url) VALUES
('c-2026-001', 'CONF2026081401', '2026年三季度全市托育机构保育急救技能线上标准化示教培训', 'SKILL_TRAINING', 'u-02', '丁主任', 'r-02', '2026-08-14 09:00:00', '2026-08-14 11:30:00', '2026-08-14 08:55:00', 'RUNNING', 28, 'https://26-yw-conf-bid-assets.softwarelink.net/vod/rec_20260814_01.mp4'),
('c-2026-002', 'CONF2026081402', '义乌市托育机构卫生保健与膳食营养专家联合研讨会', 'EXPERT_SEMINAR', 'u-02', '丁主任', 'r-01', '2026-08-18 14:00:00', '2026-08-18 16:30:00', NULL, 'SCHEDULED', 0, NULL),
('c-2026-003', 'CONF2026081103', '稠江/江东街道托育点远程督导巡查连线', 'SUPERVISION_INSPECTION', 'u-02', '丁主任', 'r-03', '2026-08-11 09:30:00', '2026-08-11 11:00:00', '2026-08-11 09:28:00', 'FINISHED', 12, 'https://26-yw-conf-bid-assets.softwarelink.net/vod/rec_20260811_03.mp4'),
('c-2026-004', 'CONF2026081904', '婴幼儿突发窒息应急处置多方会商', 'EMERGENCY_DISPATCH', 'u-01', '系统超级管理员', 'r-03', '2026-08-19 08:30:00', '2026-08-19 09:30:00', NULL, 'SCHEDULED', 0, NULL),
('c-2026-005', 'CONF2026080705', '托育从业人员职业素养与家园沟通标准化示教', 'SKILL_TRAINING', 'u-02', '丁主任', 'r-02', '2026-08-07 14:00:00', '2026-08-07 16:00:00', '2026-08-07 13:58:00', 'FINISHED', 36, 'https://26-yw-conf-bid-assets.softwarelink.net/vod/rec_20260807_05.mp4');

-- 注入督导打分记录
INSERT OR REPLACE INTO ywconf_inspection_logs (id, agency_id, inspector_id, inspector_name, safety_hygiene_score, infant_care_score, compliance_score, rectification_notes, snapshot_url) VALUES
('ins-01', 'ag-01', 'u-02', '丁主任', 98.0, 99.0, 97.5, '晨检记录与消毒记录完整规范，活动室防撞软包维护良好。', 'https://26-yw-conf-bid-assets.softwarelink.net/snapshots/insp_01.jpg'),
('ins-02', 'ag-02', 'u-02', '丁主任', 95.0, 96.5, 96.5, '膳食留样台账规范，建议补充午睡巡视电子化记录。', 'https://26-yw-conf-bid-assets.softwarelink.net/snapshots/insp_02.jpg'),
('ins-03', 'ag-03', 'u-02', '丁主任', 93.0, 95.0, 95.5, '户外活动区防晒棚需加固，请于7日内完成整改闭环。', 'https://26-yw-conf-bid-assets.softwarelink.net/snapshots/insp_03.jpg'),
('ins-04', 'ag-04', 'u-02', '丁主任', 97.0, 98.5, 97.8, '保育员持证上岗齐全，应急演练记录完整。', 'https://26-yw-conf-bid-assets.softwarelink.net/snapshots/insp_04.jpg'),
('ins-05', 'ag-06', 'u-02', '丁主任', 90.5, 93.0, 93.6, '终端离线超过4小时，请尽快恢复专网链路并补传巡检抓拍。', 'https://26-yw-conf-bid-assets.softwarelink.net/snapshots/insp_06.jpg');
