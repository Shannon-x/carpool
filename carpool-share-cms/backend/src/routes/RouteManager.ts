import { Express, Router } from 'express';
import { logger } from '../utils/logger';

export interface RouteConfig {
  path: string;
  router: Router;
  middlewares?: any[];
  public?: boolean;
  description?: string;
}

export class RouteManager {
  private routes: RouteConfig[] = [];
  private apiPrefix: string;

  constructor(apiPrefix: string = '/api/v1') {
    this.apiPrefix = apiPrefix;
  }

  /**
   * 注册路由
   */
  register(config: RouteConfig): void {
    // 检查路由是否已存在
    const existingRoute = this.routes.find(r => r.path === config.path);
    if (existingRoute) {
      logger.warn(`Route ${config.path} already registered, overwriting...`);
      this.routes = this.routes.filter(r => r.path !== config.path);
    }

    this.routes.push(config);
    logger.info(`Registered route: ${config.path} (${config.public ? 'public' : 'protected'})`);
  }

  /**
   * 应用所有路由到 Express 应用
   */
  applyRoutes(app: Express): void {
    // 按照优先级排序：具体路径优先于通配路径
    const sortedRoutes = this.routes.sort((a, b) => {
      // 公开路由优先
      if (a.public && !b.public) return -1;
      if (!a.public && b.public) return 1;
      
      // 具体路径优先
      const aSpecificity = a.path.split('/').length;
      const bSpecificity = b.path.split('/').length;
      return bSpecificity - aSpecificity;
    });

    // 应用路由
    sortedRoutes.forEach(({ path, router, middlewares = [], description }) => {
      const fullPath = `${this.apiPrefix}${path}`;
      
      if (middlewares.length > 0) {
        app.use(fullPath, ...middlewares, router);
      } else {
        app.use(fullPath, router);
      }

      logger.info(`Applied route: ${fullPath} ${description ? `- ${description}` : ''}`);
    });
  }

  /**
   * 获取所有注册的路由
   */
  getRoutes(): RouteConfig[] {
    return [...this.routes];
  }

  /**
   * 打印路由表
   */
  printRouteTable(): void {
    console.log('\n========== Route Table ==========');
    console.log('Path                     | Public | Description');
    console.log('--------------------------------|--------|------------------');
    
    this.routes.forEach(({ path, public: isPublic, description }) => {
      const fullPath = `${this.apiPrefix}${path}`.padEnd(30);
      const publicStr = (isPublic ? 'Yes' : 'No').padEnd(6);
      console.log(`${fullPath} | ${publicStr} | ${description || ''}`);
    });
    
    console.log('=================================\n');
  }
}

// 创建全局路由管理器实例
export const routeManager = new RouteManager(process.env.API_PREFIX || '/api/v1');