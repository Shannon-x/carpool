# Carpool Share CMS - 优化后的项目结构

## 🚀 快速开始

### 环境准备
```bash
# 1. 复制环境配置文件
cp .env.example .env

# 2. 编辑 .env 文件，配置必要的参数
vim .env

# 3. 安装依赖
make install
```

### 开发环境
```bash
# 启动开发服务器（仅后端）
make dev

# 启动完整开发环境（包括数据库和Redis）
make dev-all
```

### 生产部署
```bash
# 构建并启动生产环境
make deploy

# 查看日志
make logs

# 查看服务状态
make status
```

## 📁 项目结构

```
carpool-share-cms/
├── backend/                # 后端服务
│   ├── src/               
│   │   ├── config/        # 配置文件
│   │   ├── controllers/   # 控制器
│   │   ├── entities/      # 数据实体
│   │   ├── middlewares/   # 中间件
│   │   ├── routes/        # 路由
│   │   ├── services/      # 业务逻辑
│   │   └── production-server.ts  # 统一的服务器入口
│   ├── Dockerfile         
│   └── package.json       
├── frontend/              # 前端应用
│   ├── src/              
│   ├── Dockerfile        
│   └── package.json      
├── docker/               # Docker相关配置
│   ├── nginx/           # Nginx配置
│   ├── postgres/        # 数据库初始化脚本
│   └── prometheus/      # 监控配置
├── .env.example         # 环境变量示例
├── docker-compose.yml   # Docker Compose配置
├── Makefile            # 构建和部署命令
└── README.md           # 本文档
```

## 🔧 配置说明

### 环境变量

主要的环境变量都在根目录的 `.env` 文件中配置：

- **基础配置**: NODE_ENV, APP_NAME, APP_VERSION
- **数据库配置**: DB_HOST, DB_PORT, DB_USERNAME, DB_PASSWORD
- **Redis配置**: REDIS_HOST, REDIS_PORT, REDIS_PASSWORD
- **功能开关**: ENABLE_DATABASE, ENABLE_REDIS, ENABLE_QUEUES 等

### 功能开关

通过环境变量控制各项功能的启用/禁用：

```bash
ENABLE_DATABASE=true      # 启用数据库
ENABLE_REDIS=true        # 启用Redis
ENABLE_QUEUES=true       # 启用后台队列
ENABLE_MONITORING=true   # 启用监控
```

## 🛠️ 常用命令

### 开发
- `make dev` - 启动开发服务器
- `make test` - 运行测试
- `make lint` - 代码检查
- `make typecheck` - 类型检查

### 部署
- `make deploy` - 完整部署
- `make prod` - 启动生产环境
- `make prod-stop` - 停止生产环境
- `make prod-restart` - 重启生产环境

### 数据库
- `make db-migrate` - 运行数据库迁移
- `make db-generate` - 生成新的迁移
- `make backup` - 备份数据库
- `make restore BACKUP_FILE=xxx` - 恢复数据库

### 监控
- `make monitor` - 启动监控服务
- `make health` - 健康检查

## 🔍 监控和调试

### 访问地址
- 应用前端: http://localhost
- 后端API: http://localhost:3001
- Bull队列监控: http://localhost:3002
- Prometheus: http://localhost:9090
- Grafana: http://localhost:3000

### 日志查看
```bash
# 查看所有服务日志
make logs

# 查看特定服务日志
docker compose logs -f backend
```

## 🚨 故障排除

### 常见问题

1. **数据库连接失败**
   - 检查 DB_HOST 配置
   - 确认数据库服务正在运行
   - 验证用户名和密码

2. **Redis连接失败**
   - 检查 REDIS_HOST 配置
   - 如果不需要Redis，设置 `ENABLE_REDIS=false`

3. **端口冲突**
   - 修改 .env 中的端口配置
   - 检查端口是否被占用: `lsof -i :端口号`

## 📚 更多信息

- [API文档](./docs/api.md)
- [部署指南](./docs/deployment.md)
- [开发指南](./docs/development.md)