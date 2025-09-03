// 简单的 Express 服务器
const express = require('express');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3001;

// 中间件
app.use(cors({
  origin: process.env.FRONTEND_URL || 'https://cms.yun7.de',
  credentials: true
}));
app.use(express.json());

// 健康检查
app.get('/health', (req, res) => {
  res.json({ 
    success: true,
    data: { 
      status: 'ok',
      timestamp: new Date().toISOString(),
      environment: process.env.NODE_ENV || 'development'
    }
  });
});

// API 健康检查
app.get('/api/v1/health', (req, res) => {
  res.json({ 
    success: true,
    data: { 
      status: 'ok',
      timestamp: new Date().toISOString(),
      environment: process.env.NODE_ENV || 'development',
      database: {
        host: process.env.DB_HOST,
        database: process.env.DB_DATABASE
      },
      redis: {
        host: process.env.REDIS_HOST
      }
    }
  });
});

// API 文档模拟
app.get('/api/v1/api-docs', (req, res) => {
  res.json({
    openapi: '3.0.0',
    info: {
      title: 'CarPool Share CMS API',
      version: '1.0.0',
      description: '拼车合租管理系统 API'
    },
    servers: [
      {
        url: 'https://cms.yun7.de/api/v1',
        description: '生产环境'
      }
    ]
  });
});

// 系统配置 API
app.get('/api/v1/system/config', (req, res) => {
  res.json({
    success: true,
    data: {
      smtp: {
        configured: false,
        host: '',
        port: 587
      },
      telegram: {
        configured: false,
        botToken: ''
      },
      stripe: {
        configured: false
      }
    }
  });
});

// 404 处理
app.use((req, res) => {
  res.status(404).json({ 
    success: false,
    error: 'Route not found' 
  });
});

// 启动服务器
app.listen(PORT, () => {
  console.log(`✅ Server is running on port ${PORT}`);
  console.log(`🌐 Frontend URL: ${process.env.FRONTEND_URL || 'https://cms.yun7.de'}`);
  console.log(`📊 Environment: ${process.env.NODE_ENV || 'development'}`);
});