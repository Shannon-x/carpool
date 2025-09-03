# Carpool Share CMS 部署文档

## 目录

1. [系统要求](#系统要求)
2. [环境准备](#环境准备)
3. [部署方式](#部署方式)
4. [配置说明](#配置说明)
5. [启动服务](#启动服务)
6. [监控与维护](#监控与维护)
7. [常见问题](#常见问题)

## 系统要求

### 硬件要求

- CPU: 2核心及以上
- 内存: 4GB及以上
- 硬盘: 20GB及以上可用空间

### 软件要求

- Node.js 16.x 或 18.x
- PostgreSQL 12+
- Redis 6+（可选）
- Docker & Docker Compose（推荐）

## 环境准备

### 1. 克隆项目

```bash
git clone https://github.com/your-org/carpool-share-cms.git
cd carpool-share-cms
```

### 2. 安装依赖

```bash
# 安装后端依赖
cd backend
npm install

# 构建项目
npm run build
```

## 部署方式

### 方式一：Docker 部署（推荐）

#### 1. 使用 Docker Compose

```bash
# 在项目根目录
make docker-up
```

这会启动以下服务：
- PostgreSQL 数据库
- Redis 缓存
- 后端应用

#### 2. 自定义配置

编辑 `docker-compose.yml` 文件：

```yaml
services:
  backend:
    environment:
      - NODE_ENV=production
      - PORT=3001
      - DB_HOST=postgres
      - DB_PORT=5432
      - DB_USERNAME=carpool
      - DB_PASSWORD=your_secure_password
      - DB_DATABASE=carpool_cms
      - JWT_SECRET=your_jwt_secret
      - FRONTEND_URL=https://your-domain.com
```

### 方式二：直接部署

#### 1. 安装 PostgreSQL

```bash
# Ubuntu/Debian
sudo apt update
sudo apt install postgresql postgresql-contrib

# 创建数据库和用户
sudo -u postgres psql
CREATE USER carpool WITH PASSWORD 'your_password';
CREATE DATABASE carpool_cms OWNER carpool;
GRANT ALL PRIVILEGES ON DATABASE carpool_cms TO carpool;
\q
```

#### 2. 安装 Redis（可选）

```bash
# Ubuntu/Debian
sudo apt update
sudo apt install redis-server

# 启动 Redis
sudo systemctl start redis-server
sudo systemctl enable redis-server
```

#### 3. 配置环境变量

创建 `.env` 文件：

```bash
# 基础配置
NODE_ENV=production
PORT=3001

# 数据库配置
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=carpool
DB_PASSWORD=your_secure_password
DB_DATABASE=carpool_cms

# Redis配置（可选）
REDIS_HOST=localhost
REDIS_PORT=6379

# JWT配置
JWT_SECRET=your-very-long-random-string
JWT_EXPIRES_IN=7d
JWT_REFRESH_EXPIRES_IN=30d

# 前端URL
FRONTEND_URL=https://your-domain.com

# 邮件配置（可选）
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password

# 支付配置（可选）
STRIPE_SECRET_KEY=sk_test_xxxxx
STRIPE_WEBHOOK_SECRET=whsec_xxxxx

# 功能开关
ENABLE_DATABASE=true
ENABLE_REDIS=false
ENABLE_QUEUES=false
ENABLE_MONITORING=false
ENABLE_MIGRATIONS=true
ENABLE_SETTINGS=true
ENABLE_DEFAULT_ADMIN=true
```

#### 4. 运行数据库迁移

```bash
npm run migration:run
```

#### 5. 启动服务

```bash
# 生产环境启动
npm run start:prod

# 或使用 PM2
npm install -g pm2
pm2 start dist/production-server.js --name carpool-cms
pm2 save
pm2 startup
```

## 配置说明

### 功能开关

通过环境变量控制功能启用/禁用：

| 变量 | 默认值 | 说明 |
|------|--------|------|
| ENABLE_DATABASE | true | 启用数据库连接 |
| ENABLE_REDIS | false | 启用Redis缓存 |
| ENABLE_QUEUES | false | 启用后台任务队列 |
| ENABLE_MONITORING | false | 启用监控仪表板 |
| ENABLE_MIGRATIONS | true | 自动运行数据库迁移 |
| ENABLE_SETTINGS | true | 初始化系统设置 |
| ENABLE_DEFAULT_ADMIN | true | 创建默认管理员账号 |

### 安全配置

1. **JWT Secret**: 使用强随机字符串
   ```bash
   openssl rand -base64 64
   ```

2. **数据库密码**: 使用强密码，避免特殊字符导致的连接问题

3. **CORS配置**: 设置正确的前端域名
   ```
   FRONTEND_URL=https://your-actual-domain.com
   ```

### 性能优化

1. **启用压缩**
   ```
   COMPRESSION_ENABLED=true
   ```

2. **设置连接池**
   ```
   DB_POOL_SIZE=20
   ```

3. **启用Redis缓存**
   ```
   ENABLE_REDIS=true
   REDIS_HOST=localhost
   ```

## 启动服务

### 使用 Makefile

```bash
# 启动所有服务
make start

# 仅启动后端
make start-backend

# 查看日志
make logs

# 停止服务
make stop
```

### 手动启动

```bash
# 开发模式
npm run dev

# 生产模式
npm run start:prod

# 简化生产模式（不需要数据库）
make start-simple
```

## 监控与维护

### 1. 健康检查

```bash
curl http://localhost:3001/health
```

响应示例：
```json
{
  "status": "ok",
  "timestamp": "2024-01-20T10:30:00Z",
  "environment": "production",
  "features": {
    "ENABLE_DATABASE": true,
    "ENABLE_REDIS": false
  },
  "database": "connected"
}
```

### 2. 日志查看

```bash
# Docker 日志
docker logs carpool-backend -f

# PM2 日志
pm2 logs carpool-cms

# 系统日志
tail -f logs/app.log
```

### 3. 数据库备份

```bash
# 备份数据库
make db-backup

# 恢复数据库
make db-restore FILE=backup-2024-01-20.sql
```

### 4. API 文档

访问 Swagger 文档：
- 开发环境: http://localhost:3001/api-docs
- 生产环境: https://your-domain.com/api-docs（需要设置 ENABLE_SWAGGER=true）

## 常见问题

### 1. 数据库连接失败

**问题**: `password authentication failed for user`

**解决**:
- 检查数据库用户名和密码
- 确认 PostgreSQL 服务正在运行
- 检查 pg_hba.conf 配置

### 2. 端口占用

**问题**: `Error: listen EADDRINUSE: address already in use`

**解决**:
```bash
# 查找占用端口的进程
lsof -i :3001

# 修改端口
PORT=3002 npm start
```

### 3. Redis 连接失败

**问题**: `Error: connect ECONNREFUSED`

**解决**:
- 确认 Redis 服务正在运行
- 检查 Redis 连接配置
- 或禁用 Redis: `ENABLE_REDIS=false`

### 4. 权限问题

**问题**: `EACCES: permission denied`

**解决**:
```bash
# 修复文件权限
chmod -R 755 uploads/
chmod -R 755 logs/
```

### 5. 内存不足

**问题**: `JavaScript heap out of memory`

**解决**:
```bash
# 增加 Node.js 内存限制
NODE_OPTIONS="--max-old-space-size=4096" npm start
```

## 生产环境检查清单

- [ ] 设置强 JWT Secret
- [ ] 配置 HTTPS
- [ ] 启用日志记录
- [ ] 设置数据库备份
- [ ] 配置监控告警
- [ ] 限制 API 访问频率
- [ ] 禁用开发模式功能（如 Swagger）
- [ ] 配置防火墙规则
- [ ] 设置自动重启（systemd/pm2）
- [ ] 配置日志轮转

## 支持

如有问题，请联系：
- Email: support@carpoolshare.com
- GitHub Issues: https://github.com/your-org/carpool-share-cms/issues