import { Express } from 'express';
import authRoutes from './auth.routes';
import productRoutes from './product.routes';
import carpoolRoutes from './carpool.routes';
import paymentRoutes from './payment.routes';
import adminRoutes from './admin.routes';
import queueRoutes from './queue.routes';
import systemRoutes from './system.routes';
import settingsRoutes from './settings.routes';
import statisticsRoutes from './statistics.routes';
import transactionRoutes from './transaction.routes';
import userRoutes from './user.routes';
import publicRoutes from './public.routes';
import { metricsHandler } from '../controllers/metrics.controller';
import { authenticateToken } from '../middlewares/auth';
import { checkRole } from '../middlewares/auth';
import { routeManager } from './RouteManager';
import { logger } from '../utils/logger';

export const setupRoutes = (app: Express) => {
  logger.info('Setting up routes...');

  // 注册公开路由（无需认证）
  routeManager.register({
    path: '/public',
    router: publicRoutes,
    public: true,
    description: 'Public endpoints'
  });

  routeManager.register({
    path: '/auth',
    router: authRoutes,
    public: true,
    description: 'Authentication endpoints'
  });

  // 注册需要认证的路由
  routeManager.register({
    path: '/products',
    router: productRoutes,
    middlewares: [authenticateToken],
    description: 'Product management'
  });

  routeManager.register({
    path: '/carpools',
    router: carpoolRoutes,
    middlewares: [authenticateToken],
    description: 'Carpool management'
  });

  routeManager.register({
    path: '/payments',
    router: paymentRoutes,
    middlewares: [authenticateToken],
    description: 'Payment processing'
  });

  routeManager.register({
    path: '/users',
    router: userRoutes,
    middlewares: [authenticateToken],
    description: 'User management'
  });

  routeManager.register({
    path: '/transactions',
    router: transactionRoutes,
    middlewares: [authenticateToken],
    description: 'Transaction history'
  });

  routeManager.register({
    path: '/statistics',
    router: statisticsRoutes,
    middlewares: [authenticateToken],
    description: 'Statistics and analytics'
  });

  routeManager.register({
    path: '/settings',
    router: settingsRoutes,
    middlewares: [authenticateToken],
    description: 'Application settings'
  });

  // 管理员路由（需要管理员权限）
  routeManager.register({
    path: '/admin',
    router: adminRoutes,
    middlewares: [authenticateToken, checkRole('admin')],
    description: 'Admin endpoints'
  });

  routeManager.register({
    path: '/queues',
    router: queueRoutes,
    middlewares: [authenticateToken, checkRole('admin')],
    description: 'Queue management'
  });

  routeManager.register({
    path: '/system',
    router: systemRoutes,
    middlewares: [authenticateToken, checkRole('admin')],
    description: 'System management'
  });

  // 应用所有路由
  routeManager.applyRoutes(app);
  
  // 健康检查端点
  const apiPrefix = process.env.API_PREFIX || '/api/v1';
  app.get(`${apiPrefix}/health`, (req, res) => {
    res.json({
      success: true,
      data: {
        status: 'ok',
        timestamp: new Date().toISOString(),
      },
    });
  });

  // 根路径健康检查
  app.get('/health', (req, res) => {
    res.json({
      success: true,
      data: {
        status: 'ok',
        timestamp: new Date().toISOString(),
      },
    });
  });

  // Metrics endpoint for Prometheus
  app.get(`${apiPrefix}/metrics`, metricsHandler);

  // 打印路由表（仅在开发环境）
  if (process.env.NODE_ENV !== 'production') {
    routeManager.printRouteTable();
  }
};