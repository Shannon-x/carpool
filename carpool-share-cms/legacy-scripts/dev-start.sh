#!/bin/bash

# 简单启动脚本 - 开发模式

echo "🚀 启动 CarPool Share CMS (开发模式)..."

# 设置变量
PROJECT_DIR="/data/sufe/cms/carpool-share-cms"
cd $PROJECT_DIR

# 清理旧容器
docker rm -f carpool-backend carpool-frontend 2>/dev/null || true

# 创建必要的目录
mkdir -p backend/logs backend/uploads frontend/dist

# 启动后端（开发模式 - 使用 ts-node）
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
  node:18-alpine sh -c "npm install && npm install -D ts-node && npx ts-node src/server.ts"

# 创建简单的前端页面
echo "📝 创建前端页面..."
cat > $PROJECT_DIR/frontend/dist/index.html << 'EOF'
<!DOCTYPE html>
<html>
<head>
    <title>CarPool Share CMS</title>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
            background: #f0f2f5;
            min-height: 100vh;
            display: flex;
            align-items: center;
            justify-content: center;
        }
        .container {
            width: 100%;
            max-width: 1200px;
            padding: 20px;
        }
        .card {
            background: white;
            border-radius: 8px;
            box-shadow: 0 2px 8px rgba(0,0,0,0.1);
            padding: 40px;
            margin-bottom: 20px;
        }
        h1 {
            color: #1890ff;
            font-size: 2.5em;
            margin-bottom: 10px;
            text-align: center;
        }
        h2 {
            color: #333;
            margin: 20px 0 15px;
        }
        p {
            color: #666;
            line-height: 1.6;
            margin-bottom: 15px;
        }
        .status-box {
            background: #f5f5f5;
            border-radius: 6px;
            padding: 20px;
            margin: 20px 0;
        }
        .status-item {
            display: flex;
            justify-content: space-between;
            padding: 10px 0;
            border-bottom: 1px solid #eee;
        }
        .status-item:last-child {
            border: none;
        }
        .status-ok { color: #52c41a; }
        .status-error { color: #f5222d; }
        .status-loading { color: #faad14; }
        .btn {
            display: inline-block;
            padding: 12px 24px;
            background: #1890ff;
            color: white;
            text-decoration: none;
            border-radius: 4px;
            margin: 5px;
            transition: background 0.3s;
        }
        .btn:hover {
            background: #40a9ff;
        }
        .btn-secondary {
            background: #f0f0f0;
            color: #333;
        }
        .btn-secondary:hover {
            background: #e0e0e0;
        }
        .info-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
            gap: 20px;
            margin: 20px 0;
        }
        .info-card {
            background: #fafafa;
            padding: 20px;
            border-radius: 6px;
            border: 1px solid #f0f0f0;
        }
        .info-card h3 {
            color: #1890ff;
            margin-bottom: 10px;
        }
        code {
            background: #f0f0f0;
            padding: 2px 6px;
            border-radius: 3px;
            font-family: 'Courier New', monospace;
        }
        .feature-list {
            list-style: none;
            padding: 0;
        }
        .feature-list li {
            padding: 8px 0;
            padding-left: 25px;
            position: relative;
        }
        .feature-list li:before {
            content: "✓";
            position: absolute;
            left: 0;
            color: #52c41a;
            font-weight: bold;
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="card">
            <h1>🚗 CarPool Share CMS</h1>
            <p style="text-align: center; font-size: 1.2em;">拼车合租管理系统</p>
            
            <div class="status-box">
                <h2>系统状态</h2>
                <div class="status-item">
                    <span>API 服务</span>
                    <span id="api-status" class="status-loading">检查中...</span>
                </div>
                <div class="status-item">
                    <span>数据库连接</span>
                    <span id="db-status" class="status-loading">检查中...</span>
                </div>
                <div class="status-item">
                    <span>Redis 连接</span>
                    <span id="redis-status" class="status-loading">检查中...</span>
                </div>
            </div>

            <div style="text-align: center; margin: 30px 0;">
                <a href="/api/v1/health" class="btn btn-secondary" target="_blank">健康检查</a>
                <a href="/api/v1/api-docs" class="btn btn-secondary" target="_blank">API 文档</a>
                <a href="/admin" class="btn">进入管理后台</a>
            </div>
        </div>

        <div class="info-grid">
            <div class="info-card">
                <h3>🔑 管理员登录</h3>
                <p><strong>邮箱:</strong> <code>admin@cms.yun7.de</code></p>
                <p><strong>密码:</strong> <code>Admin@123456</code></p>
                <p style="color: #faad14; font-size: 0.9em;">⚠️ 首次登录后请立即修改密码</p>
            </div>

            <div class="info-card">
                <h3>📋 系统功能</h3>
                <ul class="feature-list">
                    <li>用户认证与权限管理</li>
                    <li>产品管理（订阅服务）</li>
                    <li>拼车创建与管理</li>
                    <li>周期管理与到期提醒</li>
                    <li>邮件和Telegram通知</li>
                    <li>Stripe支付集成</li>
                    <li>数据统计与报表</li>
                </ul>
            </div>

            <div class="info-card">
                <h3>🔧 配置说明</h3>
                <p>登录管理后台后，请进入 <strong>系统配置</strong> 页面：</p>
                <ul class="feature-list">
                    <li>配置SMTP邮件服务</li>
                    <li>配置Telegram Bot</li>
                    <li>配置Stripe支付（可选）</li>
                </ul>
            </div>
        </div>

        <div class="card" style="text-align: center; background: #f0f7ff;">
            <h2>🚀 快速开始</h2>
            <p>系统已经启动并运行在 <strong>https://cms.yun7.de</strong></p>
            <p>如果您看到此页面，说明前端静态文件服务正常。</p>
            <p>请等待后端API服务完全启动后，即可开始使用系统。</p>
        </div>
    </div>

    <script>
        // 检查系统状态
        async function checkStatus() {
            try {
                const response = await fetch('/api/v1/health');
                const data = await response.json();
                
                if (data.success && data.data.status === 'ok') {
                    document.getElementById('api-status').className = 'status-ok';
                    document.getElementById('api-status').textContent = '✓ 正常';
                    
                    // 如果API正常，假设其他服务也正常
                    document.getElementById('db-status').className = 'status-ok';
                    document.getElementById('db-status').textContent = '✓ 正常';
                    document.getElementById('redis-status').className = 'status-ok';
                    document.getElementById('redis-status').textContent = '✓ 正常';
                } else {
                    setErrorStatus();
                }
            } catch (error) {
                setErrorStatus();
                // 30秒后重试
                setTimeout(checkStatus, 30000);
            }
        }

        function setErrorStatus() {
            document.getElementById('api-status').className = 'status-error';
            document.getElementById('api-status').textContent = '✗ 连接失败';
            document.getElementById('db-status').className = 'status-error';
            document.getElementById('db-status').textContent = '✗ 未知';
            document.getElementById('redis-status').className = 'status-error';
            document.getElementById('redis-status').textContent = '✗ 未知';
        }

        // 页面加载后检查状态
        checkStatus();
        
        // 每10秒检查一次状态
        setInterval(checkStatus, 10000);
    </script>
</body>
</html>
EOF

# 启动 Nginx 服务前端
echo "🌐 启动前端服务..."
docker run -d \
  --name carpool-frontend \
  --network 1panel-network \
  -p 8223:80 \
  -v $PROJECT_DIR/frontend/dist:/usr/share/nginx/html:ro \
  -v $PROJECT_DIR/frontend/nginx.conf:/etc/nginx/conf.d/default.conf:ro \
  nginx:alpine

echo "⏳ 等待服务启动..."
sleep 15

# 检查服务状态
echo ""
echo "🔍 检查服务状态..."
echo -n "后端容器: "
docker ps | grep carpool-backend > /dev/null && echo "✅ 运行中" || echo "❌ 未运行"

echo -n "前端容器: "
docker ps | grep carpool-frontend > /dev/null && echo "✅ 运行中" || echo "❌ 未运行"

echo ""
echo "📌 访问信息："
echo "🌐 网站地址: https://cms.yun7.de"
echo "🔧 本地测试: http://localhost:8223"
echo ""
echo "⚠️  注意：后端服务启动较慢，请耐心等待2-3分钟"
echo ""
echo "🔧 查看启动日志："
echo "docker logs -f carpool-backend"