#!/bin/bash

# 快速启动脚本 - 用于测试

echo "🚀 快速启动 CarPool Share CMS..."

# 设置变量
PROJECT_DIR="/data/sufe/cms/carpool-share-cms"
cd $PROJECT_DIR

# 创建必要的目录
mkdir -p backend/logs backend/uploads frontend/dist

# 启动后端（开发模式）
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
  node:18-alpine sh -c "npm install && npm run start"

# 构建前端（简单构建）
echo "🏗️ 构建前端..."
docker run --rm \
  -v $PROJECT_DIR/frontend:/app \
  -w /app \
  -e VITE_API_URL=https://cms.yun7.de/api/v1 \
  node:18-alpine sh -c "npm install && npm run build || echo '构建失败，使用备用方案'"

# 如果构建失败，创建一个简单的 index.html
if [ ! -f "$PROJECT_DIR/frontend/dist/index.html" ]; then
  echo "📝 创建备用前端页面..."
  cat > $PROJECT_DIR/frontend/dist/index.html << 'EOF'
<!DOCTYPE html>
<html>
<head>
    <title>CarPool Share CMS</title>
    <meta charset="utf-8">
    <style>
        body {
            font-family: Arial, sans-serif;
            display: flex;
            justify-content: center;
            align-items: center;
            height: 100vh;
            margin: 0;
            background: #f0f2f5;
        }
        .container {
            background: white;
            padding: 40px;
            border-radius: 8px;
            box-shadow: 0 2px 8px rgba(0,0,0,0.1);
            text-align: center;
        }
        h1 { color: #1890ff; }
        p { color: #666; margin: 20px 0; }
        a {
            display: inline-block;
            padding: 10px 20px;
            background: #1890ff;
            color: white;
            text-decoration: none;
            border-radius: 4px;
            margin: 5px;
        }
        a:hover { background: #40a9ff; }
        .api-test {
            margin-top: 20px;
            padding: 20px;
            background: #f5f5f5;
            border-radius: 4px;
        }
    </style>
</head>
<body>
    <div class="container">
        <h1>🚗 CarPool Share CMS</h1>
        <p>系统正在启动中...</p>
        
        <div class="api-test">
            <h3>API 测试</h3>
            <p id="api-status">检查 API 状态...</p>
            <a href="/api/v1/health" target="_blank">健康检查</a>
            <a href="/api/v1/api-docs" target="_blank">API 文档</a>
        </div>
        
        <div style="margin-top: 30px;">
            <h3>管理员登录信息</h3>
            <p>邮箱: admin@cms.yun7.de</p>
            <p>密码: Admin@123456</p>
        </div>
    </div>
    
    <script>
        // 检查 API 状态
        fetch('/api/v1/health')
            .then(res => res.json())
            .then(data => {
                document.getElementById('api-status').textContent = 
                    data.success ? '✅ API 正常运行' : '❌ API 连接失败';
            })
            .catch(() => {
                document.getElementById('api-status').textContent = '❌ API 连接失败';
            });
    </script>
</body>
</html>
EOF
fi

# 启动 Nginx 服务前端
echo "🌐 启动前端服务..."
docker run -d \
  --name carpool-frontend \
  --network 1panel-network \
  -p 8223:80 \
  -v $PROJECT_DIR/frontend/dist:/usr/share/nginx/html:ro \
  -v $PROJECT_DIR/frontend/nginx.conf:/etc/nginx/conf.d/default.conf:ro \
  nginx:alpine

# 等待服务启动
echo "⏳ 等待服务启动..."
sleep 10

# 创建数据库表
echo "📊 初始化数据库..."
docker exec carpool-backend npm run migration:generate -- InitialSchema || true
docker exec carpool-backend npm run migration:run || true

# 创建管理员账号
echo "👤 创建管理员账号..."
docker exec carpool-backend node -e "
const bcrypt = require('bcryptjs');
async function createAdmin() {
  try {
    const { AppDataSource } = require('./dist/config/database');
    const { User } = require('./dist/entities/User');
    
    await AppDataSource.initialize();
    const userRepo = AppDataSource.getRepository(User);
    
    const adminEmail = 'admin@cms.yun7.de';
    const hashedPassword = await bcrypt.hash('Admin@123456', 10);
    
    const admin = userRepo.create({
      email: adminEmail,
      password: hashedPassword,
      name: 'Admin',
      role: 'admin',
      isActive: true,
    });
    
    await userRepo.save(admin);
    console.log('✅ 管理员账号创建成功');
  } catch (error) {
    console.log('管理员可能已存在或创建失败:', error.message);
  }
  process.exit(0);
}
createAdmin();
" || echo "管理员创建失败"

# 检查服务状态
echo ""
echo "🔍 检查服务状态..."
echo -n "后端容器: "
docker ps | grep carpool-backend > /dev/null && echo "✅ 运行中" || echo "❌ 未运行"

echo -n "前端容器: "
docker ps | grep carpool-frontend > /dev/null && echo "✅ 运行中" || echo "❌ 未运行"

echo -n "后端健康检查: "
curl -s http://localhost:3001/health | grep -q "ok" && echo "✅ 正常" || echo "❌ 异常"

echo -n "前端访问检查: "
curl -s http://localhost:8223 > /dev/null && echo "✅ 可访问" || echo "❌ 无法访问"

echo ""
echo "✅ 启动完成！"
echo ""
echo "📌 访问信息："
echo "🌐 网站地址: https://cms.yun7.de"
echo "🔧 API 地址: https://cms.yun7.de/api/v1"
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
echo "删除容器: docker rm -f carpool-backend carpool-frontend"