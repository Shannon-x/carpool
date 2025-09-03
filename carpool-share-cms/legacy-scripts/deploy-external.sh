#!/bin/bash

# 使用外部数据库和Redis的部署脚本
set -e

echo "🚀 开始部署拼车合租管理平台（使用外部数据库）..."

# 检查环境变量文件
if [ ! -f .env ]; then
    echo "❌ 错误: .env 文件不存在"
    echo "请复制 backend/.env.example 到 .env 并配置外部数据库和Redis连接"
    exit 1
fi

# 加载环境变量
export $(cat .env | grep -v '^#' | xargs)

# 验证外部连接配置
if [ -z "$DB_HOST" ] || [ "$DB_HOST" == "localhost" ] || [ "$DB_HOST" == "postgres" ]; then
    echo "⚠️  警告: DB_HOST 未配置为外部数据库地址"
    read -p "是否继续使用本地数据库？(y/n) " -n 1 -r
    echo
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        exit 1
    fi
fi

if [ -z "$REDIS_HOST" ] || [ "$REDIS_HOST" == "localhost" ] || [ "$REDIS_HOST" == "redis" ]; then
    echo "⚠️  警告: REDIS_HOST 未配置为外部Redis地址"
    read -p "是否继续使用本地Redis？(y/n) " -n 1 -r
    echo
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        exit 1
    fi
fi

# 创建必要的目录
echo "📁 创建必要的目录..."
mkdir -p backend/logs
mkdir -p backend/uploads
mkdir -p docker/nginx/ssl
mkdir -p docker/nginx/conf.d

# 停止并删除旧容器
echo "🛑 停止旧容器..."
docker-compose down

# 构建镜像
echo "🔨 构建Docker镜像..."
docker-compose build --no-cache backend frontend

# 启动服务（只启动应用服务，不启动本地数据库和Redis）
echo "🚀 启动应用服务..."
if [ "$USE_LOCAL_DB" == "true" ]; then
    docker-compose --profile local up -d
else
    docker-compose up -d backend frontend
fi

# 启动监控服务（可选）
if [ "$ENABLE_MONITORING" == "true" ]; then
    echo "📊 启动监控服务..."
    docker-compose --profile monitoring up -d
fi

# 等待服务启动
echo "⏳ 等待服务启动..."
sleep 30

# 检查服务状态
echo "🔍 检查服务状态..."
docker-compose ps

# 测试外部连接
echo "🔗 测试外部连接..."

# 测试数据库连接
docker-compose exec backend sh -c "
  echo 'Testing database connection...'
  node -e \"
    const { Client } = require('pg');
    const client = new Client({
      host: process.env.DB_HOST,
      port: process.env.DB_PORT,
      user: process.env.DB_USERNAME,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_DATABASE
    });
    client.connect()
      .then(() => {
        console.log('✅ Database connection successful');
        return client.end();
      })
      .catch(err => {
        console.error('❌ Database connection failed:', err.message);
        process.exit(1);
      });
  \"
" || true

# 测试Redis连接
docker-compose exec backend sh -c "
  echo 'Testing Redis connection...'
  node -e \"
    const Redis = require('ioredis');
    const redis = new Redis({
      host: process.env.REDIS_HOST,
      port: process.env.REDIS_PORT,
      password: process.env.REDIS_PASSWORD
    });
    redis.ping()
      .then(() => {
        console.log('✅ Redis connection successful');
        return redis.quit();
      })
      .catch(err => {
        console.error('❌ Redis connection failed:', err.message);
        process.exit(1);
      });
  \"
" || true

# 运行数据库迁移
echo "🗄️ 运行数据库迁移..."
docker-compose exec backend npm run migration:run || true

# 显示日志
echo "📋 显示服务日志..."
docker-compose logs --tail=50 backend

echo "✅ 部署完成!"
echo "📌 访问地址:"
echo "   - 前端: http://localhost"
echo "   - 后端API: http://localhost:3001/api/v1"
if [ "$ENABLE_MONITORING" == "true" ]; then
    echo "   - Bull Dashboard: http://localhost:3002"
    echo "   - Prometheus: http://localhost:9090"
    echo "   - Grafana: http://localhost:3000 (默认密码: admin)"
fi
echo ""
echo "📝 提示:"
echo "   - 确保外部数据库和Redis已经正确配置并可访问"
echo "   - 检查防火墙规则允许从Docker容器访问外部服务"
echo "   - 如需使用本地数据库和Redis，设置 USE_LOCAL_DB=true"
echo "   - 如需启用监控，设置 ENABLE_MONITORING=true"