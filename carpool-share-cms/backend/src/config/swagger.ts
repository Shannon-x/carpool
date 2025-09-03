import swaggerJsdoc from 'swagger-jsdoc';
import { version } from '../../package.json';

const swaggerOptions: swaggerJsdoc.Options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Carpool Share CMS API',
      version,
      description: `
# Carpool Share CMS API Documentation

欢迎使用 Carpool Share CMS API。这是一个订阅共享管理系统的后端 API。

## 功能特性

- 🔐 **用户认证与授权** - JWT token 认证，支持用户和管理员角色
- 🚗 **拼车管理** - 创建、加入、离开拼车组
- 💰 **支付处理** - 集成 Stripe 支付
- 📧 **通知系统** - 邮件和 Telegram 通知
- 📊 **统计分析** - 平台运营数据统计
- ⚙️ **系统管理** - 后台管理功能

## 认证说明

大部分 API 需要认证。请在请求头中包含：
\`\`\`
Authorization: Bearer YOUR_JWT_TOKEN
\`\`\`

## 响应格式

所有 API 响应都遵循统一格式：

### 成功响应
\`\`\`json
{
  "success": true,
  "timestamp": "2024-01-20T10:30:00Z",
  "data": { ... }
}
\`\`\`

### 错误响应
\`\`\`json
{
  "success": false,
  "timestamp": "2024-01-20T10:30:00Z",
  "requestId": "550e8400-e29b-41d4-a716",
  "error": {
    "code": "ERROR_CODE",
    "message": "Error message",
    "details": { ... }
  }
}
\`\`\`

## 分页

支持分页的接口使用以下查询参数：
- \`page\` - 页码（默认: 1）
- \`limit\` - 每页数量（默认: 20）

## 速率限制

API 有速率限制保护：
- 默认：每 15 分钟最多 100 个请求
- 认证用户：每 15 分钟最多 200 个请求
      `,
      contact: {
        name: 'Carpool Share CMS Support',
        email: 'support@carpoolshare.com',
        url: 'https://carpoolshare.com',
      },
      license: {
        name: 'MIT',
        url: 'https://opensource.org/licenses/MIT',
      },
    },
    servers: [
      {
        url: 'http://localhost:3001/api/v1',
        description: 'Development server',
      },
      {
        url: 'https://cms.yun7.de/api/v1',
        description: 'Production server',
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          description: '输入 JWT token',
        },
      },
      schemas: {
        // 通用响应模型
        SuccessResponse: {
          type: 'object',
          properties: {
            success: {
              type: 'boolean',
              example: true,
            },
            timestamp: {
              type: 'string',
              format: 'date-time',
            },
            data: {
              type: 'object',
            },
          },
        },
        ErrorResponse: {
          type: 'object',
          properties: {
            success: {
              type: 'boolean',
              example: false,
            },
            timestamp: {
              type: 'string',
              format: 'date-time',
            },
            requestId: {
              type: 'string',
              format: 'uuid',
            },
            error: {
              type: 'object',
              properties: {
                code: {
                  type: 'string',
                },
                message: {
                  type: 'string',
                },
                details: {
                  type: 'object',
                },
              },
            },
          },
        },
        PaginationMeta: {
          type: 'object',
          properties: {
            page: {
              type: 'integer',
              example: 1,
            },
            limit: {
              type: 'integer',
              example: 20,
            },
            total: {
              type: 'integer',
              example: 100,
            },
            totalPages: {
              type: 'integer',
              example: 5,
            },
          },
        },
        // 实体模型
        User: {
          type: 'object',
          properties: {
            id: {
              type: 'string',
              format: 'uuid',
            },
            email: {
              type: 'string',
              format: 'email',
            },
            name: {
              type: 'string',
            },
            phone: {
              type: 'string',
            },
            avatar: {
              type: 'string',
              nullable: true,
            },
            role: {
              type: 'string',
              enum: ['user', 'admin'],
            },
            status: {
              type: 'string',
              enum: ['active', 'inactive', 'suspended'],
            },
            emailVerified: {
              type: 'boolean',
            },
            createdAt: {
              type: 'string',
              format: 'date-time',
            },
            updatedAt: {
              type: 'string',
              format: 'date-time',
            },
          },
        },
        Product: {
          type: 'object',
          properties: {
            id: {
              type: 'string',
              format: 'uuid',
            },
            name: {
              type: 'string',
            },
            description: {
              type: 'string',
            },
            logo: {
              type: 'string',
              nullable: true,
            },
            category: {
              type: 'string',
            },
            originalPrice: {
              type: 'number',
              format: 'decimal',
            },
            billingCycle: {
              type: 'string',
              enum: ['monthly', 'yearly', 'one-time'],
            },
            maxSeats: {
              type: 'integer',
            },
            isActive: {
              type: 'boolean',
            },
            createdAt: {
              type: 'string',
              format: 'date-time',
            },
            updatedAt: {
              type: 'string',
              format: 'date-time',
            },
          },
        },
        Carpool: {
          type: 'object',
          properties: {
            id: {
              type: 'string',
              format: 'uuid',
            },
            title: {
              type: 'string',
            },
            description: {
              type: 'string',
            },
            image: {
              type: 'string',
              nullable: true,
            },
            status: {
              type: 'string',
              enum: ['recruiting', 'full', 'expired', 'cancelled'],
            },
            totalSeats: {
              type: 'integer',
            },
            occupiedSeats: {
              type: 'integer',
            },
            pricePerSeat: {
              type: 'number',
              format: 'decimal',
            },
            billingCycle: {
              type: 'string',
              enum: ['monthly', 'yearly', 'one-time'],
            },
            nextBillingDate: {
              type: 'string',
              format: 'date',
              nullable: true,
            },
            expiresAt: {
              type: 'string',
              format: 'date-time',
              nullable: true,
            },
            productId: {
              type: 'string',
              format: 'uuid',
            },
            creatorId: {
              type: 'string',
              format: 'uuid',
            },
            createdAt: {
              type: 'string',
              format: 'date-time',
            },
            updatedAt: {
              type: 'string',
              format: 'date-time',
            },
          },
        },
        Payment: {
          type: 'object',
          properties: {
            id: {
              type: 'string',
              format: 'uuid',
            },
            orderId: {
              type: 'string',
            },
            userId: {
              type: 'string',
              format: 'uuid',
            },
            carpoolId: {
              type: 'string',
              format: 'uuid',
              nullable: true,
            },
            amount: {
              type: 'number',
              format: 'decimal',
            },
            currency: {
              type: 'string',
              default: 'CNY',
            },
            status: {
              type: 'string',
              enum: ['pending', 'processing', 'success', 'failed', 'cancelled', 'refunded'],
            },
            paymentMethod: {
              type: 'string',
              enum: ['alipay', 'wechat', 'stripe', 'paypal'],
            },
            transactionId: {
              type: 'string',
              nullable: true,
            },
            description: {
              type: 'string',
              nullable: true,
            },
            paidAt: {
              type: 'string',
              format: 'date-time',
              nullable: true,
            },
            failedReason: {
              type: 'string',
              nullable: true,
            },
            metadata: {
              type: 'object',
              nullable: true,
            },
            createdAt: {
              type: 'string',
              format: 'date-time',
            },
            updatedAt: {
              type: 'string',
              format: 'date-time',
            },
          },
        },
      },
    },
    security: [
      {
        bearerAuth: [],
      },
    ],
    tags: [
      {
        name: 'Authentication',
        description: '用户认证相关接口',
      },
      {
        name: 'Users',
        description: '用户管理',
      },
      {
        name: 'Products',
        description: '产品管理',
      },
      {
        name: 'Carpools',
        description: '拼车管理',
      },
      {
        name: 'Payments',
        description: '支付处理',
      },
      {
        name: 'Admin',
        description: '管理员功能',
      },
      {
        name: 'Settings',
        description: '系统设置',
      },
      {
        name: 'Statistics',
        description: '统计分析',
      },
    ],
  },
  apis: [
    './src/routes/*.ts',
    './src/controllers/*.ts',
    './src/docs/*.swagger.ts',
  ],
};

export const swaggerSpec = swaggerJsdoc(swaggerOptions);