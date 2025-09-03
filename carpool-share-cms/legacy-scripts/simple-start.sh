#!/bin/bash

# 简化的快速启动脚本

echo "🚀 快速启动 CarPool Share CMS..."

# 设置变量
PROJECT_DIR="/data/sufe/cms/carpool-share-cms"
cd $PROJECT_DIR

# 创建必要的目录
mkdir -p backend/logs backend/uploads frontend/dist

# 清理旧容器
docker rm -f carpool-backend carpool-frontend 2>/dev/null || true

# 启动后端（使用 ts-node 开发模式，跳过类型检查）
echo "🔧 启动后端服务..."
docker run -d \
  --name carpool-backend \
  --network 1panel-network \
  -p 3001:3001 \
  -v $PROJECT_DIR/backend:/app \
  -v /app/node_modules \
  -w /app \
  -e NODE_ENV=development \
  -e PORT=3001 \
  -e DB_HOST=1Panel-postgresql-mb5i \
  -e DB_PORT=5432 \
  -e DB_USERNAME=carcms \
  -e DB_PASSWORD=carcms \
  -e DB_DATABASE=carcms \
  -e REDIS_HOST=1Panel-redis-gJZR \
  -e REDIS_PORT=6379 \
  -e REDIS_PASSWORD=redis_zsisjn \
  -e JWT_SECRET=jK8nP4qR7tU9wX2zA5cE8fH3jM6pS9vB \
  -e JWT_REFRESH_SECRET=aF5hJ8kL2nP6qT9uW3xC7eB4gN1mR8sV \
  -e FRONTEND_URL=https://cms.yun7.de \
  node:18-alpine sh -c "npm install && npm install -D ts-node @types/node && npx ts-node --transpile-only src/server.ts"

# 启动前端服务
echo "🌐 启动前端服务..."
docker run -d \
  --name carpool-frontend \
  --network 1panel-network \
  -p 8223:80 \
  -v $PROJECT_DIR/frontend/dist:/usr/share/nginx/html:ro \
  -v $PROJECT_DIR/frontend/nginx.conf:/etc/nginx/conf.d/default.conf:ro \
  nginx:alpine

echo "⏳ 等待服务启动..."
sleep 10

# 检查服务状态
echo ""
echo "🔍 检查服务状态..."
docker ps | grep carpool

echo ""
echo "📌 访问信息："
echo "🌐 网站地址: https://cms.yun7.de"
echo "🔧 本地测试: http://localhost:8223"
echo ""
echo "🔧 查看日志："
echo "docker logs -f carpool-backend"
echo "docker logs -f carpool-frontend"