#!/bin/bash
# 永久修复脚本 - 用于在容器启动后修复路由

# 等待服务完全启动
sleep 5

# 修复路由 - 注释掉会覆盖公开端点的路由模块
docker exec carpool-backend sh -c "sed -i '60s/^/\/\/ /' /app/dist/routes/index.js && sed -i '191s/^/\/\/ /' /app/dist/routes/index.js && sed -i '192s/^/\/\/ /' /app/dist/routes/index.js"

# 重启容器以应用更改
docker restart carpool-backend

echo "Routes fixed permanently!"