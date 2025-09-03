#!/bin/bash

# 测试管理员登录
echo "Testing admin login..."
curl -X POST https://cms.yun7.de/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@cms.yun7.de",
    "password": "admin123",
    "adminAccess": true
  }' \
  -v

echo -e "\n\nChecking backend logs..."
docker logs carpool-backend --tail=20