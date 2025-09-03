# Carpool Share CMS Makefile
# 标准化的构建和部署命令

# 变量定义
DOCKER_COMPOSE = docker compose
NODE = node
NPM = npm
BACKEND_DIR = backend
FRONTEND_DIR = frontend
PROJECT_NAME = carpool-share-cms

# 颜色定义
GREEN = \033[0;32m
YELLOW = \033[0;33m
RED = \033[0;31m
NC = \033[0m # No Color

# 默认目标
.PHONY: help
help: ## 显示帮助信息
	@echo "$(GREEN)Carpool Share CMS - 可用命令：$(NC)"
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) | sort | awk 'BEGIN {FS = ":.*?## "}; {printf "  $(YELLOW)%-20s$(NC) %s\n", $$1, $$2}'

# 开发环境
.PHONY: dev
dev: ## 启动开发环境
	@echo "$(GREEN)启动开发环境...$(NC)"
	cd $(BACKEND_DIR) && $(NPM) run dev

.PHONY: dev-all
dev-all: ## 启动完整开发环境（包括数据库和Redis）
	@echo "$(GREEN)启动完整开发环境...$(NC)"
	$(DOCKER_COMPOSE) --profile local up

# 构建
.PHONY: build
build: build-backend build-frontend ## 构建前后端

.PHONY: build-backend
build-backend: ## 构建后端
	@echo "$(GREEN)构建后端...$(NC)"
	cd $(BACKEND_DIR) && $(NPM) run build

.PHONY: build-frontend
build-frontend: ## 构建前端
	@echo "$(GREEN)构建前端...$(NC)"
	cd $(FRONTEND_DIR) && $(NPM) run build

.PHONY: build-docker
build-docker: ## 构建Docker镜像
	@echo "$(GREEN)构建Docker镜像...$(NC)"
	$(DOCKER_COMPOSE) build

# 测试
.PHONY: test
test: test-backend ## 运行所有测试

.PHONY: test-backend
test-backend: ## 运行后端测试
	@echo "$(GREEN)运行后端测试...$(NC)"
	cd $(BACKEND_DIR) && $(NPM) test

.PHONY: lint
lint: ## 运行代码检查
	@echo "$(GREEN)运行代码检查...$(NC)"
	cd $(BACKEND_DIR) && $(NPM) run lint

.PHONY: typecheck
typecheck: ## 运行类型检查
	@echo "$(GREEN)运行类型检查...$(NC)"
	cd $(BACKEND_DIR) && $(NPM) run typecheck

# 生产环境
.PHONY: prod
prod: ## 启动生产环境
	@echo "$(GREEN)启动生产环境...$(NC)"
	$(DOCKER_COMPOSE) up -d

.PHONY: prod-logs
prod-logs: ## 查看生产环境日志
	$(DOCKER_COMPOSE) logs -f

.PHONY: prod-stop
prod-stop: ## 停止生产环境
	@echo "$(YELLOW)停止生产环境...$(NC)"
	$(DOCKER_COMPOSE) down

.PHONY: prod-restart
prod-restart: prod-stop prod ## 重启生产环境

# 数据库操作
.PHONY: db-migrate
db-migrate: ## 运行数据库迁移
	@echo "$(GREEN)运行数据库迁移...$(NC)"
	cd $(BACKEND_DIR) && $(NPM) run migration:run

.PHONY: db-generate
db-generate: ## 生成数据库迁移
	@echo "$(GREEN)生成数据库迁移...$(NC)"
	cd $(BACKEND_DIR) && $(NPM) run migration:generate

.PHONY: db-revert
db-revert: ## 回滚数据库迁移
	@echo "$(YELLOW)回滚数据库迁移...$(NC)"
	cd $(BACKEND_DIR) && $(NPM) run migration:revert

# 维护命令
.PHONY: clean
clean: ## 清理构建产物
	@echo "$(YELLOW)清理构建产物...$(NC)"
	rm -rf $(BACKEND_DIR)/dist
	rm -rf $(BACKEND_DIR)/node_modules
	rm -rf $(FRONTEND_DIR)/dist
	rm -rf $(FRONTEND_DIR)/node_modules

.PHONY: install
install: ## 安装依赖
	@echo "$(GREEN)安装依赖...$(NC)"
	cd $(BACKEND_DIR) && $(NPM) install
	cd $(FRONTEND_DIR) && $(NPM) install

.PHONY: update
update: ## 更新依赖
	@echo "$(GREEN)更新依赖...$(NC)"
	cd $(BACKEND_DIR) && $(NPM) update
	cd $(FRONTEND_DIR) && $(NPM) update

# 监控
.PHONY: monitor
monitor: ## 启动监控服务
	@echo "$(GREEN)启动监控服务...$(NC)"
	$(DOCKER_COMPOSE) --profile monitoring up -d

.PHONY: logs
logs: ## 查看所有日志
	$(DOCKER_COMPOSE) logs -f

.PHONY: status
status: ## 查看服务状态
	@echo "$(GREEN)服务状态：$(NC)"
	$(DOCKER_COMPOSE) ps

# 快速命令
.PHONY: up
up: prod ## 快速启动（prod的别名）

.PHONY: down
down: prod-stop ## 快速停止（prod-stop的别名）

.PHONY: restart
restart: prod-restart ## 快速重启（prod-restart的别名）

# 部署
.PHONY: deploy
deploy: build-docker prod ## 完整部署流程
	@echo "$(GREEN)部署完成！$(NC)"

.PHONY: deploy-quick
deploy-quick: ## 快速部署（不重新构建镜像）
	@echo "$(GREEN)快速部署...$(NC)"
	$(DOCKER_COMPOSE) up -d --no-build

# 备份
.PHONY: backup
backup: ## 备份数据库
	@echo "$(GREEN)备份数据库...$(NC)"
	mkdir -p backups
	$(DOCKER_COMPOSE) exec -T postgres pg_dump -U carpool_user carpool_share_cms > backups/backup_$$(date +%Y%m%d_%H%M%S).sql
	@echo "$(GREEN)备份完成！$(NC)"

.PHONY: restore
restore: ## 恢复数据库（需要指定BACKUP_FILE）
ifndef BACKUP_FILE
	@echo "$(RED)请指定备份文件：make restore BACKUP_FILE=backups/backup_xxx.sql$(NC)"
else
	@echo "$(YELLOW)恢复数据库...$(NC)"
	$(DOCKER_COMPOSE) exec -T postgres psql -U carpool_user carpool_share_cms < $(BACKUP_FILE)
	@echo "$(GREEN)恢复完成！$(NC)"
endif

# 健康检查
.PHONY: health
health: ## 健康检查
	@echo "$(GREEN)执行健康检查...$(NC)"
	@curl -s http://localhost:3001/health | jq '.' || echo "$(RED)后端服务未响应$(NC)"
	@curl -s http://localhost/health || echo "$(RED)前端服务未响应$(NC)"

# 环境配置
.PHONY: env-init
env-init: ## 初始化环境配置
	@echo "$(GREEN)初始化环境配置...$(NC)"
	@if [ ! -f .env ]; then cp .env.example .env && echo "已创建 .env 文件"; fi
	@if [ ! -f $(BACKEND_DIR)/.env ]; then cp $(BACKEND_DIR)/.env.example $(BACKEND_DIR)/.env && echo "已创建 backend/.env 文件"; fi

.DEFAULT_GOAL := help