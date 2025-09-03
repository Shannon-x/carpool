#!/bin/bash

# CarPool Share CMS Diagnostic Script
# This script collects diagnostic information for troubleshooting

echo "=== CarPool Share CMS Diagnostic Report ==="
echo "Generated at: $(date)"
echo ""

# System Information
echo "=== System Information ==="
echo "OS: $(uname -a)"
echo "Docker Version: $(docker --version)"
echo "Docker Compose Version: $(docker-compose --version)"
echo ""

# Container Status
echo "=== Container Status ==="
docker-compose ps
echo ""

# Container Resource Usage
echo "=== Container Resource Usage ==="
docker stats --no-stream
echo ""

# Environment Variables (sanitized)
echo "=== Environment Variables (sanitized) ==="
if [ -f .env ]; then
    echo "Environment file exists"
    grep -E "^(NODE_ENV|PORT|DB_HOST|DB_PORT|REDIS_HOST|REDIS_PORT)" .env | sed 's/=.*/=***/'
else
    echo "WARNING: .env file not found"
fi
echo ""

# Database Connection Test
echo "=== Database Connection Test ==="
docker-compose exec -T postgres pg_isready -U carpool_user -d carpool_share_cms || echo "Database connection failed"
echo ""

# Redis Connection Test
echo "=== Redis Connection Test ==="
docker-compose exec -T redis redis-cli ping || echo "Redis connection failed"
echo ""

# Backend Health Check
echo "=== Backend Health Check ==="
curl -s http://localhost:3001/health || echo "Backend health check failed"
echo ""

# Queue Status
echo "=== Queue Status ==="
curl -s http://localhost:3001/api/v1/queues/stats || echo "Queue status check failed"
echo ""

# Recent Backend Logs
echo "=== Recent Backend Logs (last 50 lines) ==="
docker-compose logs --tail=50 backend 2>&1
echo ""

# Recent Frontend Logs
echo "=== Recent Frontend Logs (last 50 lines) ==="
docker-compose logs --tail=50 frontend 2>&1
echo ""

# Database Logs
echo "=== Recent Database Logs (last 30 lines) ==="
docker-compose logs --tail=30 postgres 2>&1
echo ""

# Redis Logs
echo "=== Recent Redis Logs (last 30 lines) ==="
docker-compose logs --tail=30 redis 2>&1
echo ""

# Disk Usage
echo "=== Disk Usage ==="
df -h
echo ""

# Docker System Info
echo "=== Docker System Info ==="
docker system df
echo ""

# Network Configuration
echo "=== Docker Networks ==="
docker network ls
echo ""

# Volume Information
echo "=== Docker Volumes ==="
docker volume ls
echo ""

echo "=== Diagnostic Report Complete ==="
echo "Please share this report when seeking help."