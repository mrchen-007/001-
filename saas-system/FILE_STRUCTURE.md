# 智造价云 - 项目文件结构

```
saas-system/
├── README.md                    # 项目说明
├── DEPLOY.md                    # 部署指南
├── ARCHITECTURE.md              # 架构文档
├── FILE_STRUCTURE.md            # 本文件
├── docker-compose.yml           # Docker编排配置
├── .env.example                 # 环境变量示例
├── start.sh                     # 启动脚本
├── stop.sh                      # 停止脚本
│
├── backend/                     # 后端服务
│   ├── Dockerfile               # 后端Docker配置
│   ├── package.json             # 后端依赖
│   ├── tsconfig.json            # TypeScript配置
│   │
│   ├── prisma/
│   │   └── schema.prisma        # 数据库模型定义
│   │
│   └── src/
│       ├── index.ts             # 后端入口
│       │
│       ├── middleware/
│       │   ├── auth.ts          # JWT认证中间件
│       │   └── errorHandler.ts  # 错误处理中间件
│       │
│       ├── routes/
│       │   ├── auth.ts          # 认证路由
│       │   ├── users.ts         # 用户路由
│       │   ├── projects.ts      # 项目路由
│       │   ├── contracts.ts     # 合同路由
│       │   ├── boqs.ts          # 工程量清单路由
│       │   ├── settlements.ts   # 结算路由
│       │   ├── ai.ts            # AI助手路由
│       │   └── subscriptions.ts # 订阅路由
│       │
│       └── services/
│           └── aiService.ts     # Kimi AI服务
│
└── frontend/                    # 前端应用
    ├── Dockerfile               # 前端Docker配置
    ├── nginx.conf               # Nginx配置
    ├── package.json             # 前端依赖
    ├── tsconfig.json            # TypeScript配置
    ├── vite.config.ts           # Vite配置
    ├── tailwind.config.js       # Tailwind配置
    ├── postcss.config.js        # PostCSS配置
    ├── index.html               # HTML入口
    │
    └── src/
        ├── main.tsx             # 前端入口
        ├── App.tsx              # 根组件
        ├── index.css            # 全局样式
        │
        ├── lib/
        │   └── utils.ts         # 工具函数
        │
        ├── api/
        │   ├── client.ts        # API客户端
        │   ├── auth.ts          # 认证API
        │   ├── projects.ts      # 项目API
        │   ├── contracts.ts     # 合同API
        │   ├── ai.ts            # AI助手API
        │   └── subscriptions.ts # 订阅API
        │
        ├── stores/
        │   └── authStore.ts     # 认证状态管理
        │
        ├── layouts/
        │   └── DashboardLayout.tsx  # Dashboard布局
        │
        ├── components/
        │   └── ui/              # UI组件库
        │       ├── button.tsx
        │       ├── card.tsx
        │       ├── input.tsx
        │       ├── label.tsx
        │       ├── badge.tsx
        │       ├── modal.tsx
        │       ├── select.tsx
        │       ├── textarea.tsx
        │       ├── table.tsx
        │       ├── scroll-area.tsx
        │       └── Progress.tsx
        │
        └── pages/
            ├── LandingPage.tsx      # 落地页
            ├── LoginPage.tsx        # 登录页
            ├── RegisterPage.tsx     # 注册页
            │
            └── dashboard/
                ├── OverviewPage.tsx     # 总览页
                ├── ProjectsPage.tsx     # 项目管理页
                ├── ContractsPage.tsx    # 合同审核页
                ├── AIAssistantPage.tsx  # AI助手页
                └── SubscriptionPage.tsx # 订阅管理页
```

## 关键文件说明

### 配置文件

| 文件 | 说明 |
|-----|------|
| `docker-compose.yml` | Docker服务编排，定义所有容器 |
| `.env.example` | 环境变量模板，复制为.env后修改 |
| `backend/prisma/schema.prisma` | 数据库模型定义 |

### 后端核心

| 文件 | 说明 |
|-----|------|
| `backend/src/index.ts` | 后端入口，Express应用配置 |
| `backend/src/services/aiService.ts` | Kimi AI服务集成 |
| `backend/src/middleware/auth.ts` | JWT认证中间件 |

### 前端核心

| 文件 | 说明 |
|-----|------|
| `frontend/src/App.tsx` | 路由配置和页面结构 |
| `frontend/src/api/client.ts` | Axios API客户端配置 |
| `frontend/src/stores/authStore.ts` | Zustand认证状态管理 |

### 页面组件

| 文件 | 说明 |
|-----|------|
| `LandingPage.tsx` | 产品展示落地页 |
| `LoginPage.tsx` | 用户登录 |
| `DashboardLayout.tsx` | Dashboard布局框架 |
| `OverviewPage.tsx` | 数据总览仪表盘 |
| `ProjectsPage.tsx` | 项目管理（CRUD） |
| `ContractsPage.tsx` | 合同管理和AI审核 |
| `AIAssistantPage.tsx` | AI对话助手 |
| `SubscriptionPage.tsx` | 订阅套餐管理 |
