# 智造价云 SaaS系统 - Makefile

.PHONY: help start stop restart logs build clean db-migrate db-generate

help: ## 显示帮助信息
	@echo "智造价云 SaaS系统 - 可用命令:"
	@echo ""
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) | awk 'BEGIN {FS = ":.*?## "}; {printf "  \033[36m%-15s\033[0m %s\n", $$1, $$2}'

start: ## 启动所有服务
	./start.sh

stop: ## 停止所有服务
	./stop.sh

restart: ## 重启所有服务
	docker-compose restart

build: ## 重新构建所有服务
	docker-compose down
	docker-compose up -d --build

logs: ## 查看所有服务日志
	docker-compose logs -f

logs-backend: ## 查看后端日志
	docker-compose logs -f backend

logs-frontend: ## 查看前端日志
	docker-compose logs -f frontend

logs-db: ## 查看数据库日志
	docker-compose logs -f postgres

db-migrate: ## 执行数据库迁移
	docker-compose exec backend npx prisma migrate deploy

db-generate: ## 生成Prisma客户端
	docker-compose exec backend npx prisma generate

db-studio: ## 启动Prisma Studio
	docker-compose exec backend npx prisma studio

db-backup: ## 备份数据库
	@mkdir -p backups
	@docker-compose exec -T postgres pg_dump -U costcontrol cost_control_saas > backups/backup_$$(date +%Y%m%d_%H%M%S).sql
	@echo "✅ 数据库备份完成"

db-restore: ## 恢复数据库 (使用: make db-restore FILE=backup_xxx.sql)
	@if [ -z "$(FILE)" ]; then \
		echo "❌ 请指定备份文件: make db-restore FILE=backup_xxx.sql"; \
		exit 1; \
	fi
	cat $(FILE) | docker-compose exec -T postgres psql -U costcontrol cost_control_saas
	@echo "✅ 数据库恢复完成"

shell-backend: ## 进入后端容器
	docker-compose exec backend sh

shell-db: ## 进入数据库容器
	docker-compose exec postgres psql -U costcontrol -d cost_control_saas

clean: ## 清理所有容器和数据（⚠️ 危险操作）
	@echo "⚠️  这将删除所有容器和数据！"
	@read -p "确定继续? [y/N] " confirm; \
	if [ "$$confirm" = "y" ] || [ "$$confirm" = "Y" ]; then \
		docker-compose down -v; \
		docker system prune -f; \
		echo "✅ 清理完成"; \
	else \
		echo "❌ 已取消"; \
	fi

status: ## 查看服务状态
	docker-compose ps

health: ## 检查服务健康状态
	@curl -s http://localhost:3001/health | jq . || echo "❌ 服务未启动"
