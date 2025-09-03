#!/bin/bash

# 部署脚本
set -e

echo "🚀 开始部署拼车合租管理平台..."

# 检查环境变量文件
if [ ! -f backend/.env.production ]; then
    echo "❌ 错误: backend/.env.production 文件不存在"
    echo "请复制 backend/.env.example 并配置生产环境变量"
    exit 1
fi

# 创建必要的目录
echo "📁 创建必要的目录..."
mkdir -p backend/logs
mkdir -p backend/uploads
mkdir -p docker/nginx/ssl
mkdir -p docker/nginx/conf.d
mkdir -p docker/prometheus
mkdir -p docker/grafana/dashboards
mkdir -p docker/grafana/datasources

# 停止并删除旧容器
echo "🛑 停止旧容器..."
docker-compose down

# 构建镜像
echo "🔨 构建Docker镜像..."
docker-compose build --no-cache

# 启动服务
echo "🚀 启动服务..."
docker-compose up -d

# 等待服务启动
echo "⏳ 等待服务启动..."
sleep 30

# 检查服务状态
echo "🔍 检查服务状态..."
docker-compose ps

# 运行数据库迁移
echo "🗄️ 运行数据库迁移..."
docker-compose exec backend npm run migration:run || true

# 显示日志
echo "📋 显示服务日志..."
docker-compose logs --tail=50

echo "✅ 部署完成!"
echo "📌 访问地址:"
echo "   - 前端: http://localhost"
echo "   - 后端API: http://localhost:3001/api/v1"
echo "   - Prometheus: http://localhost:9090"
echo "   - Grafana: http://localhost:3000 (默认密码: admin)"