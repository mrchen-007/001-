# 智造价云 - 智能造价管控SaaS平台

> 专为施工单位商务管理部门打造的AI驱动造价管理解决方案

## 核心功能

### 六大智能造价场景

| 功能模块 | 描述 | AI能力 |
|---------|------|--------|
| 工程量清单智能审核 | 自动审核工程量清单的完整性和准确性 | 智能识别缺项、漏项、重复项 |
| 变更签证智能管理 | 变更申请智能评估和签证自动生成 | 影响分析、量价联动计算 |
| 材料价差动态调整 | 实时跟踪材料价格，自动调差 | 价格预测、风险预警 |
| 分包结算智能审核 | 分包商结算单智能审核 | 异常检测、合规检查 |
| 进度款支付智能管控 | 进度款支付智能审批 | 支付建议、超付预警 |
| 竣工结算一键生成 | 结算资料智能整合 | 自动汇总、报告生成 |

### 系统特性

- **AI驱动**: 集成Kimi大模型，提供智能审核和分析
- **数据安全**: 企业级数据加密和权限管理
- **灵活部署**: 支持SaaS和私有化部署
- **开放API**: 提供完整的RESTful API接口
- **多租户**: 支持组织架构和项目管理

## 技术架构

![系统架构图](./architecture-diagram.png)

```
┌─────────────────────────────────────────────────────────────┐
│                        前端层 (React)                         │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐        │
│  │ 登录注册  │ │ Dashboard │ │ 项目管理  │ │ AI助手   │        │
│  └──────────┘ └──────────┘ └──────────┘ └──────────┘        │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                        API网关 (Express)                      │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐        │
│  │ 认证服务  │ │ 项目管理  │ │ 合同审核  │ │ AI服务   │        │
│  └──────────┘ └──────────┘ └──────────┘ └──────────┘        │
└─────────────────────────────────────────────────────────────┘
                              │
        ┌─────────────────────┼─────────────────────┐
        ▼                     ▼                     ▼
┌───────────────┐    ┌───────────────┐    ┌───────────────┐
│  PostgreSQL   │    │    Redis      │    │   Kimi API    │
│   (主数据库)   │    │   (缓存)      │    │   (AI能力)    │
└───────────────┘    └───────────────┘    └───────────────┘
```

## 快速开始

### Docker Compose 一键部署

```bash
# 1. 克隆项目
git clone <repository-url>
cd saas-system

# 2. 配置环境变量
cp .env.example .env
# 编辑 .env，填写 KIMI_API_KEY

# 3. 启动服务
docker-compose up -d

# 4. 访问系统
# 前端: http://localhost
# API: http://localhost:3001/api
```

详细部署说明请参考 [DEPLOY.md](./DEPLOY.md)

## 开发环境

### 后端开发

```bash
cd backend
npm install
npm run dev
```

### 前端开发

```bash
cd frontend
npm install
npm run dev
```

## API接口

### 认证接口

| 方法 | 路径 | 描述 |
|-----|------|------|
| POST | /api/auth/register | 用户注册 |
| POST | /api/auth/login | 用户登录 |
| POST | /api/auth/refresh | 刷新Token |
| GET | /api/auth/me | 获取当前用户 |

### 项目管理

| 方法 | 路径 | 描述 |
|-----|------|------|
| GET | /api/projects | 获取项目列表 |
| POST | /api/projects | 创建项目 |
| GET | /api/projects/:id | 获取项目详情 |
| PUT | /api/projects/:id | 更新项目 |
| DELETE | /api/projects/:id | 删除项目 |

### 合同审核

| 方法 | 路径 | 描述 |
|-----|------|------|
| GET | /api/contracts | 获取合同列表 |
| POST | /api/contracts | 创建合同 |
| POST | /api/contracts/:id/audit | AI审核合同 |
| GET | /api/contracts/:id/audit-result | 获取审核结果 |

### AI助手

| 方法 | 路径 | 描述 |
|-----|------|------|
| POST | /api/ai/chat | 发送消息 |
| GET | /api/ai/sessions | 获取会话列表 |
| GET | /api/ai/sessions/:id/messages | 获取会话消息 |

完整API文档请参考 Swagger UI: http://localhost:3001/api/docs

## 订阅套餐

| 套餐 | 价格 | 项目数 | AI审核 | 适用场景 |
|-----|------|--------|--------|---------|
| 免费版 | ¥0 | 3个 | 50次/月 | 个人体验 |
| 专业版 | ¥299/月 | 20个 | 500次/月 | 小型团队 |
| 企业版 | ¥999/月 | 无限 | 无限 | 大型企业 |

## 目录结构

```
saas-system/
├── backend/                 # 后端服务
│   ├── src/
│   │   ├── routes/         # API路由
│   │   ├── services/       # 业务服务
│   │   ├── middleware/     # 中间件
│   │   └── utils/          # 工具函数
│   ├── prisma/
│   │   └── schema.prisma   # 数据库模型
│   └── Dockerfile
├── frontend/               # 前端应用
│   ├── src/
│   │   ├── pages/          # 页面组件
│   │   ├── components/     # 通用组件
│   │   ├── api/            # API客户端
│   │   └── stores/         # 状态管理
│   └── Dockerfile
├── docker-compose.yml      # 部署配置
├── .env.example           # 环境变量示例
├── DEPLOY.md              # 部署指南
└── README.md              # 项目说明
```

## 环境变量

### 必需配置

| 变量 | 说明 | 示例 |
|-----|------|------|
| KIMI_API_KEY | Kimi API密钥 | sk-xxx |
| JWT_SECRET | JWT签名密钥 | random-string |
| DATABASE_URL | 数据库连接URL | postgresql://... |

### 可选配置

| 变量 | 说明 | 默认值 |
|-----|------|--------|
| REDIS_URL | Redis连接URL | redis://localhost:6379 |
| SMTP_HOST | 邮件服务器地址 | - |
| VITE_API_URL | 前端API地址 | http://localhost:3001/api |

## 技术栈

- **前端**: React 18, TypeScript, Vite, Tailwind CSS, shadcn/ui, React Query, Zustand
- **后端**: Node.js, Express, TypeScript, Prisma
- **数据库**: PostgreSQL 15
- **缓存**: Redis 7
- **AI**: Kimi API (Moonshot AI)
- **部署**: Docker, Docker Compose

## 贡献指南

1. Fork 项目
2. 创建特性分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送分支 (`git push origin feature/AmazingFeature`)
5. 创建 Pull Request

## 许可证

商业软件，保留所有权利。

## 联系我们

- 技术支持: support@your-company.com
- 商务合作: business@your-company.com

---

<p align="center">
  <strong>智造价云 - 让造价管理更智能</strong>
</p>
