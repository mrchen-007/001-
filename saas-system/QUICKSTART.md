# 智造价云 - 快速启动指南

## 5分钟快速启动

### 1. 获取代码

```bash
cd /mnt/okcomputer/output/saas-system
```

### 2. 配置环境变量

```bash
# 复制环境变量模板
cp .env.example .env

# 编辑 .env 文件，设置Kimi API密钥
nano .env
```

**必须配置**:
```
KIMI_API_KEY=sk-your-kimi-api-key-here
JWT_SECRET=your-random-secret-key
```

> 获取Kimi API密钥: https://platform.moonshot.cn/

### 3. 一键启动

```bash
./start.sh
```

### 4. 访问系统

- 🌐 前端界面: http://localhost
- 🔌 后端API: http://localhost:3001/api
- 💓 健康检查: http://localhost:3001/health

### 5. 默认账号

系统启动后会自动创建默认管理员账号：
- 邮箱: admin@example.com
- 密码: admin123

**生产环境请务必修改默认密码！**

---

## 常用操作

### 查看日志

```bash
# 查看所有服务日志
docker-compose logs -f

# 查看后端日志
docker-compose logs -f backend

# 查看前端日志
docker-compose logs -f frontend
```

### 停止服务

```bash
./stop.sh
# 或
docker-compose down
```

### 重启服务

```bash
docker-compose restart
```

### 数据库操作

```bash
# 进入数据库容器
docker-compose exec postgres psql -U costcontrol -d cost_control_saas

# 执行迁移
docker-compose exec backend npx prisma migrate deploy

# 生成客户端
docker-compose exec backend npx prisma generate
```

---

## 功能验证

### 1. 用户注册/登录

1. 访问 http://localhost
2. 点击"立即体验"或"登录"
3. 注册新账号或使用默认账号登录

### 2. 创建项目

1. 登录后进入 Dashboard
2. 点击"项目管理"
3. 点击"新建项目"按钮
4. 填写项目信息并保存

### 3. AI合同审核

1. 进入"合同审核"页面
2. 点击"新建合同"
3. 填写合同信息
4. 点击"AI智能审核"
5. 等待审核结果

### 4. AI助手对话

1. 进入"AI助手"页面
2. 在输入框中输入造价相关问题
3. 点击发送，等待AI回复

---

## 故障排查

### 服务无法启动

```bash
# 检查端口占用
netstat -tlnp | grep -E '80|3001|5432|6379'

# 停止占用端口的进程
sudo kill -9 <PID>
```

### 数据库连接失败

```bash
# 检查数据库容器状态
docker-compose ps postgres

# 重启数据库
docker-compose restart postgres
```

### AI功能无法使用

```bash
# 检查API密钥配置
docker-compose exec backend sh -c 'echo $KIMI_API_KEY'

# 测试API连接
curl -H "Authorization: Bearer $KIMI_API_KEY" https://api.moonshot.cn/v1/models
```

---

## 生产环境部署

### 1. 修改配置

编辑 `.env` 文件：
```
NODE_ENV=production
JWT_SECRET=<强密钥，至少32位随机字符串>
DATABASE_URL=<云数据库连接URL>
REDIS_URL=<云Redis连接URL>
```

### 2. 配置HTTPS

使用Nginx或云负载均衡配置SSL证书。

### 3. 配置域名

```
前端: https://your-domain.com
API: https://api.your-domain.com
```

### 4. 备份策略

```bash
# 创建备份脚本
crontab -e

# 每天凌晨备份数据库
0 0 * * * /path/to/backup.sh
```

---

## 技术支持

遇到问题？

1. 查看详细文档: [DEPLOY.md](./DEPLOY.md)
2. 查看架构设计: [ARCHITECTURE.md](./ARCHITECTURE.md)
3. 查看文件结构: [FILE_STRUCTURE.md](./FILE_STRUCTURE.md)
