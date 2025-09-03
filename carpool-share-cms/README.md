# 拼车合租管理平台 (Carpool Share CMS)

<p align="center">
  <img src="https://img.shields.io/badge/Node.js-v18+-green.svg" alt="Node.js">
  <img src="https://img.shields.io/badge/TypeScript-v5.0+-blue.svg" alt="TypeScript">
  <img src="https://img.shields.io/badge/React-v18+-blue.svg" alt="React">
  <img src="https://img.shields.io/badge/PostgreSQL-v13+-blue.svg" alt="PostgreSQL">
  <img src="https://img.shields.io/badge/Redis-v7+-red.svg" alt="Redis">
  <img src="https://img.shields.io/badge/Docker-v20+-blue.svg" alt="Docker">
</p>

一个专业的拼车合租管理系统，用于管理共享订阅服务，支持多人分摊费用、自动周期管理、到期提醒等功能。

## 📋 目录

- [功能特性](#功能特性)
- [系统架构](#系统架构)
- [快速开始](#快速开始)
- [Docker部署](#docker部署)
- [配置说明](#配置说明)
- [API文档](#api文档)
- [开发指南](#开发指南)
- [故障排除](#故障排除)
- [贡献指南](#贡献指南)

## ✨ 功能特性

### 核心功能
- 🔐 **用户管理**：完整的认证系统，支持邮箱注册、JWT认证
- 📦 **产品管理**：管理各类订阅产品（Netflix、Spotify、云服务等）
- 🚗 **拼车管理**：创建、加入、管理拼车团，自动追踪座位状态
- ⏰ **周期管理**：自动计算到期时间，多级提醒机制
- 💳 **支付系统**：集成Stripe支付，支持多种支付方式
- 📧 **通知系统**：邮件通知、Telegram机器人、站内消息
- 📊 **管理后台**：数据统计、用户管理、财务报表
- 🔄 **队列系统**：基于Bull的任务队列，支持批量处理

### 技术特性
- 🏗️ **微服务架构**：前后端分离，易于扩展
- 🔒 **安全性**：JWT认证、权限控制、数据加密
- 🚀 **高性能**：Redis缓存、数据库连接池、查询优化
- 📈 **可监控**：Prometheus + Grafana监控体系
- 🌐 **国际化**：支持多语言、多时区、多币种
- 🔧 **易部署**：Docker容器化，一键部署

## 🏗️ 系统架构

```
┌─────────────┐     ┌─────────────┐     ┌─────────────┐
│   前端应用   │     │   移动端    │     │  第三方应用  │
└──────┬──────┘     └──────┬──────┘     └──────┬──────┘
       │                   │                    │
       └───────────────────┴────────────────────┘
                           │
                    ┌──────▼──────┐
                    │   Nginx     │
                    │  (反向代理)  │
                    └──────┬──────┘
                           │
       ┌───────────────────┴────────────────────┐
       │                                        │
┌──────▼──────┐                         ┌──────▼──────┐
│  后端API    │                         │  静态资源   │
│  (Node.js)  │                         │   (CDN)    │
└──────┬──────┘                         └─────────────┘
       │
       ├─────────────┬─────────────┬─────────────┐
       │             │             │             │
┌──────▼──────┐ ┌───▼────┐ ┌─────��─────┐ ┌────▼────┐
│ PostgreSQL  │ │ Redis  │ │   Bull    │ │ Stripe  │
│  (主数据库)  │ │ (缓存) │ │  (队列)   │ │ (支付)  │
└─────────────┘ └────────┘ └───────────┘ └─────────┘
```

## 🚀 快速开始

### 环境要求

- Docker 20.10+
- Docker Compose 2.0+
- Git

### 1. 克隆项目

```bash
git clone https://github.com/your-username/carpool-share-cms.git
cd carpool-share-cms
```

### 2. 配置环境变量

```bash
cp backend/.env.example .env
```

编辑 `.env` 文件，配置必要的环境变量（详见[配置说明](#配置说明)）

### 3. 快速启动

```bash
# 使用本地数据库和Redis（开发环境）
./deploy.sh

# 或者使用外部数据库和Redis（生产环境）
./deploy-external.sh
```

访问应用：
- 前端：http://localhost
- API：http://localhost:3001/api/v1
- API文档：http://localhost:3001/api-docs

## 🐳 Docker部署

### 部署模式

#### 1. 完整本地部署（开发/测试）

包含所有服务的完整部署，适合开发和测试环境。

```bash
# 启动所有服务（包括本地数据库和Redis）
docker-compose --profile local up -d

# 包含监控服务
docker-compose --profile local --profile monitoring up -d
```

#### 2. 生产部署（使用外部服务）

使用外部数据库和Redis，适合生产环境。

```bash
# 只启动应用服务
docker-compose up -d backend frontend

# 包含监控服务
docker-compose --profile monitoring up -d
```

#### 3. 自定义部署

```bash
# 构建镜像
docker-compose build

# 启动特定服务
docker-compose up -d backend frontend redis

# 查看服务状态
docker-compose ps

# 查看日志
docker-compose logs -f backend

# 停止服务
docker-compose down

# 清理所有数据（谨慎使用）
docker-compose down -v
```

### Docker Compose 配置详解

#### 服务列表

| 服务名 | 描述 | 端口 | Profile |
|--------|------|------|---------|
| postgres | PostgreSQL数据库 | 5432 | local |
| redis | Redis缓存和队列 | 6379 | local |
| backend | 后端API服务 | 3001 | - |
| frontend | 前端Web服务 | 80/443 | - |
| bull-board | 队列监控面板 | 3002 | monitoring |
| prometheus | 监控数据收集 | 9090 | monitoring |
| grafana | 监控可视化 | 3000 | monitoring |

#### 环境变量配置

```bash
# .env 文件示例

# 应用配置
NODE_ENV=production
PORT=3001

# 数据库配置（外部数据库）
DB_HOST=your-database.amazonaws.com
DB_PORT=5432
DB_USERNAME=carpool_user
DB_PASSWORD=your_secure_password
DB_DATABASE=carpool_share_cms
DB_SSL=true

# Redis配置（外部Redis）
REDIS_HOST=your-redis.elasticache.amazonaws.com
REDIS_PORT=6379
REDIS_PASSWORD=your_redis_password
REDIS_TLS=true

# 其他配置...
```

### 生产环境部署步骤

#### 1. 准备工作

```bash
# 1. 创建部署目录
mkdir -p /opt/carpool-share-cms
cd /opt/carpool-share-cms

# 2. 克隆代码
git clone https://github.com/your-username/carpool-share-cms.git .

# 3. 创建环境变量文件
cp backend/.env.example .env
# 编辑 .env 文件，配置生产环境变量
```

#### 2. SSL证书配置

```bash
# 创建SSL证书目录
mkdir -p docker/nginx/ssl

# 复制SSL证书（如果有）
cp /path/to/your/cert.pem docker/nginx/ssl/
cp /path/to/your/key.pem docker/nginx/ssl/

# 或使用Let's Encrypt
docker run -it --rm \
  -v $(pwd)/docker/nginx/ssl:/etc/letsencrypt \
  certbot/certbot certonly --standalone \
  -d yourdomain.com
```

#### 3. 构建和部署

```bash
# 构建生产镜像
docker-compose build --no-cache

# 启动服务
docker-compose up -d backend frontend

# 检查服务状态
docker-compose ps

# 查看日志
docker-compose logs -f

# 运行数据库迁移
docker-compose exec backend npm run migration:run
```

#### 4. 配置反向代理（可选）

如果使用外部Nginx：

```nginx
server {
    listen 80;
    server_name yourdomain.com;
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name yourdomain.com;

    ssl_certificate /path/to/cert.pem;
    ssl_certificate_key /path/to/key.pem;

    location / {
        proxy_pass http://localhost:80;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    location /api {
        proxy_pass http://localhost:3001;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

### 容器资源限制

生产环境建议设置资源限制：

```yaml
# docker-compose.override.yml
version: '3.8'

services:
  backend:
    deploy:
      resources:
        limits:
          cpus: '2'
          memory: 2G
        reservations:
          cpus: '1'
          memory: 1G

  frontend:
    deploy:
      resources:
        limits:
          cpus: '1'
          memory: 512M
        reservations:
          cpus: '0.5'
          memory: 256M
```

### 备份策略

#### 数据库备份

```bash
# 备份脚本 backup.sh
#!/bin/bash
DATE=$(date +%Y%m%d_%H%M%S)
BACKUP_DIR="/backup/postgres"
mkdir -p $BACKUP_DIR

# 备份数据库
docker-compose exec -T postgres pg_dump -U carpool_user carpool_share_cms | gzip > $BACKUP_DIR/backup_$DATE.sql.gz

# 保留最近7天的备份
find $BACKUP_DIR -name "backup_*.sql.gz" -mtime +7 -delete
```

#### 定时备份

```bash
# 添加到crontab
0 2 * * * /opt/carpool-share-cms/backup.sh
```

### 监控和日志

#### 1. 启用监控

```bash
# 启动监控服务
docker-compose --profile monitoring up -d

# 访问监控面板
# Prometheus: http://localhost:9090
# Grafana: http://localhost:3000 (admin/admin)
# Bull Board: http://localhost:3002
```

#### 2. 日志管理

```bash
# 查看实时日志
docker-compose logs -f backend

# 查看特定时间段的日志
docker-compose logs --since "2024-01-01" --until "2024-01-02" backend

# 导出日志
docker-compose logs backend > backend.log
```

#### 3. 日志轮转

```bash
# /etc/logrotate.d/carpool-share-cms
/opt/carpool-share-cms/backend/logs/*.log {
    daily
    rotate 7
    compress
    delaycompress
    notifempty
    create 0640 root root
    sharedscripts
}
```

### 故障恢复

#### 1. 服务重启

```bash
# 重启单个服务
docker-compose restart backend

# 重启所有服务
docker-compose restart

# 强制重新创建容器
docker-compose up -d --force-recreate backend
```

#### 2. 数据库恢复

```bash
# 恢复数据库
gunzip -c backup_20240101_020000.sql.gz | docker-compose exec -T postgres psql -U carpool_user carpool_share_cms
```

#### 3. 清理和重置

```bash
# 清理未使用的资源
docker system prune -a

# 重置所有数据（谨慎！）
docker-compose down -v
rm -rf backend/logs/* backend/uploads/*
```

## ⚙️ 配置说明

### 基础配置

项目使用简单的环境变量配置，适合使用本地已存在的数据库和Redis服务。

#### 1. 复制配置文件

```bash
cp backend/.env.example .env
```

#### 2. 基本配置项

```bash
# .env 文件

# 服务器配置
NODE_ENV=development  # development 或 production
PORT=3001

# 数据库配置（使用本地外部PostgreSQL）
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=carpool_user
DB_PASSWORD=your_password
DB_DATABASE=carpool_share_cms

# Redis配置（使用本地外部Redis）
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=  # 如果没有密码可以留空
REDIS_DB=0

# JWT密钥（请使用强密钥）
JWT_SECRET=your_jwt_secret_at_least_32_chars
JWT_REFRESH_SECRET=your_refresh_secret_at_least_32_chars

# 邮件配置
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASSWORD=your_app_password  # Gmail需要使用应用专用密码

# Telegram Bot
TELEGRAM_BOT_TOKEN=your_bot_token

# Stripe支付
STRIPE_SECRET_KEY=sk_test_xxx
STRIPE_WEBHOOK_SECRET=whsec_xxx

# 前端地址
FRONTEND_URL=http://localhost:3000
```

### 数据库设置

#### 1. 创建数据库和用户

```sql
-- 连接到PostgreSQL
psql -U postgres

-- 创建数据库
CREATE DATABASE carpool_share_cms;

-- 创建用户
CREATE USER carpool_user WITH PASSWORD 'your_password';

-- 授权
GRANT ALL PRIVILEGES ON DATABASE carpool_share_cms TO carpool_user;
```

#### 2. 运行数据库迁移

```bash
cd backend
npm run migration:run
```

### Redis设置

项目使用单一Redis实例，通过不同的key前缀区分不同功能：
- 缓存：`carpool:cache:*`
- 队列：`bull:*`
- 会话：`carpool:session:*`

### 环境变量详细说明

| 变量名 | 描述 | 默认值 | 必填 |
|--------|------|--------|------|
| NODE_ENV | 运行环境 | development | 否 |
| PORT | 服务端口 | 3001 | 否 |
| DB_HOST | 数据库主机 | localhost | 是 |
| DB_PORT | 数据库端口 | 5432 | 否 |
| DB_USERNAME | 数据库用户名 | carpool_user | 是 |
| DB_PASSWORD | 数据库密码 | - | 是 |
| DB_DATABASE | 数据库名 | carpool_share_cms | 是 |
| REDIS_HOST | Redis主机 | localhost | 是 |
| REDIS_PORT | Redis端口 | 6379 | 否 |
| REDIS_PASSWORD | Redis密码 | - | 否 |
| JWT_SECRET | JWT密钥 | - | 是 |
| JWT_REFRESH_SECRET | 刷新令牌密钥 | - | 是 |

## 📚 API文档

### 认证相关

```bash
# 用户注册
POST /api/v1/auth/register
{
  "email": "user@example.com",
  "password": "password123",
  "name": "张三"
}

# 用户登录
POST /api/v1/auth/login
{
  "email": "user@example.com",
  "password": "password123"
}

# 刷新令牌
POST /api/v1/auth/refresh-token
{
  "refreshToken": "your_refresh_token"
}
```

### 产品管理

```bash
# 获取产品列表
GET /api/v1/products?page=1&limit=20&category=streaming

# 创建产品（管理员）
POST /api/v1/products
Authorization: Bearer <token>
{
  "name": "Netflix",
  "category": "streaming",
  "originalPrice": 98,
  "billingCycle": "monthly",
  "maxSeats": 5
}
```

更多API文档请访问：http://localhost:3001/api-docs

## 🔧 开发指南

### 本地开发环境

```bash
# 后端开发
cd backend
npm install
npm run dev

# 前端开发
cd frontend
npm install
npm run dev
```

### 代码规范

- 使用ESLint进行代码检查
- 使用Prettier进行代码格式化
- 提交前运行测试

```bash
# 运行测试
npm test

# 代码检查
npm run lint

# 类型检查
npm run typecheck
```

### 项目结构

```
carpool-share-cms/
├── backend/                 # 后端项目
│   ├── src/
│   │   ├── entities/       # 数据库实体
│   │   ├── controllers/    # 控制器
│   │   ├── services/       # 业务逻辑
│   │   ├── middlewares/    # 中间件
│   │   ├── routes/         # 路由
│   │   ├── jobs/          # 后台任务
│   │   └── utils/         # 工具函数
│   └── package.json
├── frontend/               # 前端项目
│   ├── src/
│   │   ├── components/    # 组件
│   │   ├── pages/        # 页面
│   │   ├── services/     # API服务
│   │   ├── store/        # 状态管理
│   │   └── utils/        # 工具函数
│   └── package.json
├── docker/                # Docker相关配置
├── docs/                  # 文档
├── docker-compose.yml     # Docker Compose配置
└── README.md             # 项目说明
```

## 🔍 故障排除

### 常见问题

#### 1. 数据库连接失败

```bash
# 检查数据库容器
docker-compose ps postgres

# 查看数据库日志
docker-compose logs postgres

# 测试连接
docker-compose exec postgres psql -U carpool_user -d carpool_share_cms
```

#### 2. Redis连接失败

```bash
# 检查Redis容器
docker-compose ps redis

# 测试连接
docker-compose exec redis redis-cli ping
```

#### 3. 前端无法访问后端

检查：
- Nginx配置是否正确
- 后端服务是否运行
- 防火��规则
- CORS配置

#### 4. 队列任务不执行

```bash
# 查看队列状态
curl http://localhost:3001/api/v1/queues/stats

# 查看Bull Board
open http://localhost:3002

# 检查Redis连接
docker-compose exec backend npm run test:redis
```

### 性能优化

#### 1. 数据库优化

```sql
-- 添加索引
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_participants_expiry ON participants(expiry_date);

-- 分析查询
EXPLAIN ANALYZE SELECT * FROM your_query;
```

#### 2. Redis优化

```bash
# 监控Redis
docker-compose exec redis redis-cli monitor

# 查看内存使用
docker-compose exec redis redis-cli info memory
```

#### 3. 应用优化

- 启用Gzip压缩
- 使用CDN加速静态资源
- 启用HTTP/2
- 优化图片大小

## 🤝 贡献指南

1. Fork项目
2. 创建功能分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 创建Pull Request

## 📄 许可证

MIT License - 查看 [LICENSE](LICENSE) 文件了解详情

## 📞 支持

- 📧 Email: support@carpoolshare.com
- 💬 Discord: [加入我们的社区](https://discord.gg/carpoolshare)
- 📖 文档: [https://docs.carpoolshare.com](https://docs.carpoolshare.com)

---

<p align="center">Made with ❤️ by CarPool Share Team</p>