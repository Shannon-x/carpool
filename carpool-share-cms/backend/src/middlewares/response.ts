import { Response } from 'express';
import { classToPlain, ClassTransformOptions } from 'class-transformer';

// 默认的转换选项
const defaultTransformOptions: ClassTransformOptions = {
  excludeExtraneousValues: false,
  enableImplicitConversion: true,
  groups: [],
};

/**
 * 扩展 Express Response 对象，添加标准化的响应方法
 */
declare global {
  namespace Express {
    interface Response {
      success(data?: any, meta?: any): void;
      paginate(data: any[], pagination: any): void;
      error(message: string, statusCode?: number, details?: any): void;
    }
  }
}

/**
 * 注册响应方法到 Response 原型
 */
export function setupResponseMethods() {
  /**
   * 成功响应
   */
  (Response.prototype as any).success = function(data?: any, meta?: any) {
    const response: any = {
      success: true,
      timestamp: new Date().toISOString(),
    };

    if (data !== undefined) {
      // 使用 class-transformer 转换数据
      response.data = classToPlain(data, defaultTransformOptions);
    }

    if (meta) {
      Object.assign(response, meta);
    }

    this.json(response);
  };

  /**
   * 分页响应
   */
  (Response.prototype as any).paginate = function(data: any[], pagination: any) {
    const response = {
      success: true,
      timestamp: new Date().toISOString(),
      data: classToPlain(data, defaultTransformOptions),
      pagination: {
        page: pagination.page || 1,
        limit: pagination.limit || 20,
        total: pagination.total || 0,
        totalPages: pagination.totalPages || Math.ceil((pagination.total || 0) / (pagination.limit || 20)),
      },
    };

    this.json(response);
  };

  /**
   * 错误响应
   */
  (Response.prototype as any).error = function(message: string, statusCode: number = 500, details?: any) {
    const response: any = {
      success: false,
      timestamp: new Date().toISOString(),
      error: message,
    };

    if (details) {
      response.details = details;
    }

    this.status(statusCode).json(response);
  };
}

/**
 * 响应拦截中间件
 * 自动转换所有响应数据
 */
export function responseInterceptor(req: any, res: Response, next: any) {
  // 保存原始的 json 方法
  const originalJson = res.json.bind(res);

  // 重写 json 方法
  res.json = function(data: any) {
    // 如果数据已经是标准格式，直接返回
    if (data && typeof data === 'object' && 'success' in data) {
      return originalJson(data);
    }

    // 否则，转换为标准格式
    const response = {
      success: true,
      timestamp: new Date().toISOString(),
      data: classToPlain(data, defaultTransformOptions),
    };

    return originalJson(response);
  };

  next();
}