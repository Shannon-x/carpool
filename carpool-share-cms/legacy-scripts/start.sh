#!/bin/bash

# 生产环境启动脚本

echo "🚀 启动 CarPool Share CMS..."

# 设置变量
PROJECT_DIR="/data/sufe/cms/carpool-share-cms"
cd $PROJECT_DIR

# 创建必要的目录
mkdir -p backend/logs backend/uploads frontend/dist

# 清理旧容器
docker rm -f carpool-backend carpool-frontend 2>/dev/null || true

# 编译后端代码
echo "📦 编译后端代码..."
cd $PROJECT_DIR/backend
npm install
npm run build

# 启动后端（生产模式）
echo "🔧 启动后端服务..."
docker run -d \
  --name carpool-backend \
  --network 1panel-network \
  -p 3001:3001 \
  -v $PROJECT_DIR/backend:/app \
  -v /app/node_modules \
  -w /app \
  -e NODE_ENV=production \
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
  node:18-alpine sh -c "npm ci --production && node dist/server.js"

# 构建前端
echo "🏗️ 构建前端..."
cd $PROJECT_DIR/frontend
npm install
VITE_API_URL=https://cms.yun7.de/api/v1 npm run build

# 创建 nginx 配置
cat > $PROJECT_DIR/frontend/nginx.conf << 'EOF'
server {
    listen 80;
    server_name localhost;
    root /usr/share/nginx/html;
    index index.html;

    # 压缩
    gzip on;
    gzip_types text/plain text/css text/javascript application/javascript application/json;
    gzip_min_length 1000;

    # API 代理
    location /api {
        proxy_pass http://carpool-backend:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
        
        # 超时设置
        proxy_connect_timeout 60s;
        proxy_send_timeout 60s;
        proxy_read_timeout 60s;
    }

    # 健康检查
    location /health {
        proxy_pass http://carpool-backend:3001/health;
        access_log off;
    }

    # SPA 路由
    location / {
        try_files $uri $uri/ /index.html;
    }

    # 静态文件缓存
    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2|ttf|eot)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
}
EOF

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

# 运行数据库迁移
echo "📊 运行数据库迁移..."
docker exec carpool-backend npm run migration:run

# 创建默认管理员账号
echo "👤 创建管理员账号..."
docker exec carpool-backend node -e "
const { createDefaultAdmin } = require('./dist/utils/init-admin');
createDefaultAdmin().then(() => {
  console.log('管理员创建完成');
  process.exit(0);
}).catch(err => {
  console.error('管理员创建失败:', err);
  process.exit(1);
});
"

# 检查服务状态
echo ""
echo "🔍 检查服务状态..."
echo -n "后端容器: "
docker ps | grep carpool-backend > /dev/null && echo "✅ 运行中" || echo "❌ 未运行"

echo -n "前端容器: "
docker ps | grep carpool-frontend > /dev/null && echo "✅ 运行中" || echo "❌ 未运行"

echo -n "后端健康检查: "
curl -s http://localhost:3001/health | grep -q "ok" && echo "✅ 正常" || echo "❌ 异常"

echo ""
echo "✅ 部署完成！"
echo ""
echo "📌 访问信息："
echo "🌐 网站地址: https://cms.yun7.de"
echo "📚 API 文档: https://cms.yun7.de/api/v1/api-docs"
echo ""
echo "👤 默认管理员："
echo "邮箱: admin@cms.yun7.de"
echo "密码: Admin@123456"
echo ""
echo "🔧 常用命令："
echo "查看后端日志: docker logs -f carpool-backend"
echo "查看前端日志: docker logs -f carpool-frontend"
echo "停止服务: docker stop carpool-backend carpool-frontend"
echo "重启服务: docker restart carpool-backend carpool-frontend"