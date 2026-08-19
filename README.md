# 义乌市妇幼保健院托育会议系统项目 (330782260529030000008-YWCG2026055GK)

> 部署域名 (Host): [https://26-yw-conf-bid.softwarelink.net/](https://26-yw-conf-bid.softwarelink.net/)  
> 项目仓库 (Repo): [https://github.com/softwarelink-net/26-yw-conf-bid](https://github.com/softwarelink-net/26-yw-conf-bid)

![控制台预览](docs/assets/dashboard-preview.png)

---

## 部署与运行说明

### 环境要求
- Node.js >= 18.0.0
- npm >= 9.0.0 或 pnpm >= 8.0.0
- Cloudflare Wrangler CLI >= 3.0.0

### 安装依赖
```bash
npm install
```

### 本地运行
```bash
# 启动前端本地开发服务器
npm run dev

# 启动本地 Cloudflare Worker 模拟环境
npx wrangler dev
```

### 演示账号一览
| 账号名称 | 登录账号 | 默认密码 | 角色权限 |
| :--- | :--- | :--- | :--- |
| 妇保院超管 | `admin` | `Admin@2026` | `ROLE_SUPER_ADMIN` (超级管理员) |
| 托育培训师 | `trainer` | `Train@2026` | `ROLE_TRAINING_HOST` (托育指导培训专家) |
| 稠江托育点 | `agency` | `Agency@2026` | `ROLE_INSTITUTION_USER` (基层托育机构端) |
| 院领导长官 | `leader` | `Leader@2026` | `ROLE_DECISION_MAKER` (决策研判领导) |

### 生产构建与部署到 Cloudflare
```bash
# 1. 前端生产构建打包
npm run build

# 2. 部署共享 Cloudflare Worker (allworld)
npm run deploy:worker

# 3. 同步前端静态构建产物至 R2 存储桶
npm run upload:r2
```

### 常用脚本一览
- `npm run dev`: 本地启动 Vite 开发服务
- `npm run build`: 前端生产构建并输出到 dist 目录
- `npm run lint`: 检查与修复 TypeScript / Vue 代码格式
- `npm run db:migrate`: 执行 Cloudflare D1 数据库结构迁移
- `npm run db:seed`: 注入义乌妇保院托育会议业务演示种子数据

### 目录结构
```text
26-yw-conf-bid/
├── docs/
│   └── assets/
│       └── dashboard-preview.png
├── src/
│   ├── assets/
│   ├── components/
│   │   ├── common/
│   │   │   └── GlobalStickyBanner.vue
│   │   └── layout/
│   ├── layouts/
│   │   ├── AuthLayout.vue
│   │   └── MainLayout.vue
│   ├── router/
│   │   └── index.ts
│   ├── stores/
│   ├── views/
│   │   ├── auth/
│   │   ├── dashboard/
│   │   ├── conference/
│   │   ├── training/
│   │   ├── supervision/
│   │   └── system/
│   ├── App.vue
│   └── main.ts
├── worker/
│   ├── index.ts
│   ├── router.ts
│   └── handlers/
├── schema.sql
├── wrangler.toml
├── package.json
└── README.md
```

---

## 招标公告全文

### 1. 标题
义乌市政府采购中心关于义乌市妇幼保健院托育会议系统项目的公开招标公告

### 2. 项目发包方
义乌市妇幼保健院

### 3. 项目编号
330782260529030000008-YWCG2026055GK

### 4. 项目发布时间
2026-08-14 02:28

### 5. 关键词
义乌市妇幼保健院, 托育会议系统, 视频会议系统采购, 医疗信息化, 浙江政府采购, 330782260529030000008-YWCG2026055GK, 金华招标

### 6. 摘要
义乌市妇幼保健院公开招标托育会议系统项目，预算金额62.76万元，最高限价62.76万元，接受联合体投标，中标人需在合同签订之日起30天内完成产品交货、安装、调试、验收合格并投入试运行。投标文件提交截止时间为2026年9月7日09:30。

### 7. 技术要点
- **多网段低延迟音视频协同与 MCU 调度**：打通医院内网、政务专网与托育机构公网，支持 1080P/4K 高清低延时交互。
- **托育业务定制化交互套件**：集成远程示教双向互动、音视频加密录制、AI 语音纪要与在线考核打分。
- **托育机构一键连线与智能巡查**：支持全市托育点位远程巡查轮询、预置位抓拍与督导闭环工单流转。
- **极简 Serverless 高可用架构**：基于 Cloudflare Workers + D1 架构，实现多租户毫秒级调度与超低运维成本。

### 8. 技术创新性
- **未成年人隐私智能保护与动态盲水印**：在多方视讯及录播回放流中集成人脸/场景隐私保护算法，并叠加不可篡改动态追溯水印。
- **全域托育服务视讯态势感知雷达**：多维度构建全市托育机构视讯连线活跃度、培训覆盖率及督导整改达成率宏观看板。

---

## 免责声明

1. **数据来源与合规性**：本系统展示的所有招标信息、项目背景及采购需求均来源于公开招投标平台（如中国招标投标公共服务平台、中国建设银行龙集采平台等）。系统仅用于技术方案演示、架构原型验证与演示搭建，不涉及任何商业非法抓取或数据篡改。
2. **技术实现路径**：本系统前端基于 Vue 3 + Tailwind CSS 构建，后端基于 Cloudflare Workers 极简无服务器架构，数据存储采用 Cloudflare D1 关系型数据库，完整符合分布式高可用与银企对接安全标准。
3. **保密承诺**：开发团队严格遵守保密义务，系统内示例数据均经过伪化脱敏处理（Anonymized），不包含真实患者医疗健康信息（PHI）或建行敏感金融交易数据。
4. **知识产权与巧合声明**：本系统中涉及的商标、机构名称（中国建设银行、川北医学院附属医院等）归各自合法持有人所有。演示代码与系统架构若与实际投产系统存在相似之处，纯属技术通用设计之巧合。
5. **免责条款**：本演示系统不具备实际金融扣款功能，不承担因非授权使用、不可抗力或第三方平台接口变更所导致的任何法律责任与经济损失。
