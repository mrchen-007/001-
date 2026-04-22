# 造价管控SaaS系统 - 部署指南

## 系统架构

```
┌─────────────────┐     ┌─────────────────┐     ┌─────────────────┐
│     前端        │────▶│     后端        │────▶│   PostgreSQL    │
│   (React)       │     │  (Node.js)      │     │    (数据库)      │
│    :80          │◀────│    :3001        │◀────│    :5432        │
└─────────────────┘     └─────────────────┘     └─────────────────┘
                               │
                               ▼
                        ┌─────────────────┐
                        │     Redis       │
                        │    (缓存)       │
                        │    :6379        │
                        └─────────────────┘
```

## 快速开始

### 方式一：Docker Compose 部署（推荐）

#### 1. 环境要求

- Docker 20.10+
- Docker Compose 2.0+
- 4GB+ 可用内存
- 10GB+ 可用磁盘空间

#### 2. 获取Kimi API密钥

1. 访问 [Moonshot AI平台](https://platform.moonshot.cn/)
2. 注册并登录账号
3. 进入"API密钥管理"页面
4. 创建新的API密钥
5. 复制密钥备用

#### 3. 配置环境变量

```bash
# 复制环境变量示例文件
cp .env.example .env

# 编辑 .env 文件，填写必要的配置
nano .env
```

必须配置：
- `KIMI_API_KEY`: 您的Kimi API密钥
- `JWT_SECRET`: 生产环境使用强密钥

#### 4. 启动服务

```bash
# 构建并启动所有服务
docker-compose up -d --build

# 查看服务状态
docker-compose ps

# 查看日志
docker-compose logs -f
```

#### 5. 初始化数据库

```bash
# 进入后端容器
docker-compose exec backend sh

# 执行数据库迁移
npx prisma migrate deploy

# 生成Prisma客户端
npx prisma generate

# 可选：添加初始数据
npx prisma db seed
```

#### 6. 访问系统

- 前端界面: http://localhost
- 后端API: http://localhost:3001/api
- API文档: http://localhost:3001/api/docs

---

### 方式二：手动部署

#### 后端部署

```bash
# 1. 进入后端目录
cd backend

# 2. 安装依赖
npm ci

# 3. 配置环境变量
cp .env.example .env
# 编辑 .env 文件

# 4. 执行数据库迁移
npx prisma migrate deploy

# 5. 构建
npm run build

# 6. 启动
npm start
```

#### 前端部署

```bash
# 1. 进入前端目录
cd frontend

# 2. 安装依赖
npm ci

# 3. 配置环境变量
cp .env.example .env
# 编辑 .env 文件，设置 VITE_API_URL

# 4. 构建
npm run build

# 5. 部署到Web服务器
# 将 dist 目录内容复制到 nginx/html 目录
cp -r dist/* /var/www/html/
```

---

## 生产环境配置

### 1. 使用HTTPS

#### Nginx 配置示例

```nginx
server {
    listen 443 ssl http2;
    server_name your-domain.com;

    ssl_certificate /path/to/cert.pem;
    ssl_certificate_key /path/to/key.pem;

    location / {
        proxy_pass http://localhost:80;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

### 2. 配置域名

```bash
# 修改 docker-compose.yml 中的环境变量
frontend:
  environment:
    VITE_API_URL: https://api.your-domain.com/api

backend:
  environment:
    CORS_ORIGIN: https://your-domain.com
```

### 3. 数据库备份

```bash
# 创建备份脚本
#!/bin/bash
BACKUP_DIR="/backups"
DATE=$(date +%Y%m%d_%H%M%S)
docker-compose exec -T postgres pg_dump -U costcontrol cost_control_saas > $BACKUP_DIR/backup_$DATE.sql

# 添加到 crontab，每天凌晨备份
0 0 * * * /path/to/backup.sh
```

### 4. 监控和日志

```bash
# 使用 Docker 日志驱动
# docker-compose.yml
services:
  backend:
    logging:
      driver: "json-file"
      options:
        max-size: "10m"
        max-file: "3"
```

---

## 系统维护

### 更新部署

```bash
# 拉取最新代码
git pull

# 重新构建并启动
docker-compose down
docker-compose up -d --build

# 执行数据库迁移
docker-compose exec backend npx prisma migrate deploy
```

### 查看日志

```bash
# 查看所有服务日志
docker-compose logs -f

# 查看特定服务日志
docker-compose logs -f backend

# 查看最近100行日志
docker-compose logs --tail=100 backend
```

### 数据迁移

```bash
# 导出数据
docker-compose exec postgres pg_dump -U costcontrol cost_control_saas > backup.sql

# 导入数据
cat backup.sql | docker-compose exec -T postgres psql -U costcontrol cost_control_saas
```

---

## 故障排查

### 服务无法启动

```bash
# 检查端口占用
netstat -tlnp | grep -E '80|3001|5432|6379'

# 检查容器状态
docker-compose ps

# 查看详细日志
docker-compose logs --tail=100
```

### 数据库连接失败

```bash
# 检查数据库容器状态
docker-compose ps postgres

# 进入数据库容器检查
docker-compose exec postgres psql -U costcontrol -d cost_control_saas -c "\dt"
```

### AI功能无法使用

```bash
# 检查API密钥配置
docker-compose exec backend sh -c 'echo $KIMI_API_KEY'

# 测试API连接
curl -H "Authorization: Bearer $KIMI_API_KEY" https://api.moonshot.cn/v1/models
```

---

## API文档

启动服务后访问：
- Swagger UI: http://localhost:3001/api/docs
- OpenAPI JSON: http://localhost:3001/api/docs.json

---

## 技术栈

- **前端**: React 18 + TypeScript + Vite + Tailwind CSS + shadcn/ui
- **后端**: Node.js + Express + TypeScript
- **数据库**: PostgreSQL 15 + Prisma ORM
- **缓存**: Redis 7
- **AI**: Kimi API (Moonshot AI)
- **部署**: Docker + Docker Compose

---

## 许可证

商业软件，保留所有权利。

---

## 联系方式

技术支持: support@your-company.com
商务合作: business@your-company.com
