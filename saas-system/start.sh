#!/bin/bash

# 智造价云 SaaS系统 - 启动脚本

set -e

echo "🚀 启动智造价云 SaaS系统..."

# 检查环境变量文件
if [ ! -f .env ]; then
    echo "⚠️  未找到 .env 文件，使用默认配置"
    echo "建议: cp .env.example .env 并修改配置"
fi

# 检查 Docker
if ! command -v docker &> /dev/null; then
    echo "❌ Docker 未安装，请先安装 Docker"
    exit 1
fi

if ! command -v docker-compose &> /dev/null; then
    echo "❌ Docker Compose 未安装，请先安装 Docker Compose"
    exit 1
fi

# 创建必要目录
echo "📁 创建必要目录..."
mkdir -p uploads backups

# 构建并启动服务
echo "🔨 构建并启动服务..."
docker-compose down 2>/dev/null || true
docker-compose up -d --build

# 等待数据库启动
echo "⏳ 等待数据库启动..."
sleep 5

# 执行数据库迁移
echo "🔄 执行数据库迁移..."
docker-compose exec -T backend npx prisma migrate deploy || true

echo ""
echo "✅ 智造价云 SaaS系统启动成功！"
echo ""
echo "📱 访问地址:"
echo "   - 前端界面: http://localhost"
echo "   - 后端API: http://localhost:3001/api"
echo "   - 健康检查: http://localhost:3001/health"
echo ""
echo "📊 常用命令:"
echo "   - 查看日志: docker-compose logs -f"
echo "   - 停止服务: docker-compose down"
echo "   - 重启服务: docker-compose restart"
echo ""
echo "🔧 如需配置Kimi AI功能，请在 .env 文件中设置 KIMI_API_KEY"
