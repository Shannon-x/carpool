#!/bin/bash

# 生产环境部署脚本
# Carpool Share CMS Production Deployment

set -e  # Exit on error

# 颜色输出
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m'

echo -e "${YELLOW}=== Carpool Share CMS 生产环境部署 ===${NC}"
echo ""

# 1. 检查环境变量
echo -e "${YELLOW}1. 检查环境配置...${NC}"
if [ ! -f .env ]; then
    echo -e "${RED}错误: .env 文件不存在${NC}"
    exit 1
fi
echo -e "${GREEN}✓ 环境配置文件存在${NC}"

# 2. 构建后端
echo -e "\n${YELLOW}2. 构建后端...${NC}"
cd backend
npm run build
cd ..
echo -e "${GREEN}✓ 后端构建完成${NC}"

# 3. 停止现有容器
echo -e "\n${YELLOW}3. 停止现有容器...${NC}"
docker compose -f docker-compose.prod.yml down || true
echo -e "${GREEN}✓ 现有容器已停止${NC}"

# 4. 构建 Docker 镜像
echo -e "\n${YELLOW}4. 构建 Docker 镜像...${NC}"
docker compose -f docker-compose.prod.yml build --no-cache
echo -e "${GREEN}✓ Docker 镜像构建完成${NC}"

# 5. 启动新容器
echo -e "\n${YELLOW}5. 启动生产环境容器...${NC}"
docker compose -f docker-compose.prod.yml up -d
echo -e "${GREEN}✓ 容器启动完成${NC}"

# 6. 等待服务就绪
echo -e "\n${YELLOW}6. 等待服务就绪...${NC}"
sleep 10

# 7. 检查服务状态
echo -e "\n${YELLOW}7. 检查服务状态...${NC}"
docker compose -f docker-compose.prod.yml ps

# 8. 健康检查
echo -e "\n${YELLOW}8. 执行健康检查...${NC}"
echo -n "后端健康检查: "
BACKEND_HEALTH=$(curl -s http://localhost:3001/api/v1/health | jq -r '.data.status' 2>/dev/null || echo "failed")
if [ "$BACKEND_HEALTH" = "ok" ]; then
    echo -e "${GREEN}✓ 正常${NC}"
else
    echo -e "${RED}✗ 失败${NC}"
fi

echo -n "前端健康检查: "
FRONTEND_HEALTH=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:8223/health)
if [ "$FRONTEND_HEALTH" = "200" ]; then
    echo -e "${GREEN}✓ 正常${NC}"
else
    echo -e "${RED}✗ 失败${NC}"
fi

# 9. 显示访问信息
echo -e "\n${YELLOW}=== 部署完成 ===${NC}"
echo -e "前端访问地址: ${GREEN}https://cms.yun7.de${NC}"
echo -e "后端API地址: ${GREEN}http://localhost:3001${NC}"
echo -e "管理员登录邮箱: ${GREEN}admin@cms.yun7.de${NC}"
echo -e "管理员密码: ${GREEN}admin123${NC}"

# 10. 查看日志
echo -e "\n${YELLOW}查看日志命令:${NC}"
echo "docker compose -f docker-compose.prod.yml logs -f"
