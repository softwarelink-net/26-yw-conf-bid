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
    room_code TEXT NOT NULL UNIQUE,
    room_name TEXT NOT NULL,
    location TEXT NOT NULL,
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
    street_town TEXT NOT NULL,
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
