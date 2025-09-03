# CDN 配置指南 / CDN Configuration Guide

## 概述 / Overview

本项目已优化支持任何 CDN 服务。系统会自动检测并使用正确的客户端 IP，无需针对特定 CDN 进行配置。

## 工作原理 / How It Works

系统按以下优先级检测真实客户端 IP：

1. **CF-Connecting-IP** - Cloudflare
2. **X-Real-IP** - 通用 nginx/代理设置
3. **X-Forwarded-For** - 标准代理头
4. **直接连接 IP** - 无代理时的回退

## 配置步骤 / Configuration Steps

### 1. 设置信任的代理跳数

在 `.env` 文件中设置 `TRUST_PROXY`：

```bash
# 对于 CDN -> Nginx -> App 架构，设置为 2
TRUST_PROXY=2

# 对于直接连接（无 CDN），设置为 1
TRUST_PROXY=1

# 信任所有代理（不推荐生产环境使用）
TRUST_PROXY=true
```

### 2. 常见 CDN 配置示例

#### Cloudflare
无需额外配置，系统会自动检测 `CF-Connecting-IP` 头。

#### AWS CloudFront
确保 CloudFront 配置转发以下头：
- X-Forwarded-For
- X-Forwarded-Proto
- Host

#### Fastly
配置 Fastly 添加 `X-Real-IP` 头：
```vcl
set req.http.X-Real-IP = client.ip;
```

#### Akamai
配置 Akamai 转发 `True-Client-IP` 头。如需支持，可在 rateLimiter.ts 中添加：
```typescript
const akamaiIp = req.headers['true-client-ip'];
```

### 3. 验证配置

部署后，检查日志确认正确识别客户端 IP：

```bash
docker logs carpool-backend | grep "auth/login"
```

## 安全建议 / Security Recommendations

1. **生产环境**：始终设置具体的代理跳数，避免使用 `TRUST_PROXY=true`
2. **监控**：定期检查日志，确保没有 IP 欺骗
3. **速率限制**：根据实际流量调整 `.env` 中的速率限制参数

## 故障排除 / Troubleshooting

### 登录总是失败
- 检查 `TRUST_PROXY` 设置是否正确
- 查看后端日志中的客户端 IP 是否正确

### 速率限制过于严格
- 确认系统正确识别不同用户的 IP
- 调整 `RATE_LIMIT_MAX` 和 `RATE_LIMIT_WINDOW_MS`

### 健康检查被限流
健康检查路径 `/health` 已自动排除在速率限制之外。