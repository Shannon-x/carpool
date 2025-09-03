import { Request, Response, NextFunction } from 'express';
import { v4 as uuidv4 } from 'uuid';

// 扩展 Request 接口
declare global {
  namespace Express {
    interface Request {
      id: string;
      startTime: number;
    }
  }
}

/**
 * 生成请求ID的中间件
 * 为每个请求分配唯一的ID，用于日志追踪
 */
export function requestIdMiddleware(req: Request, res: Response, next: NextFunction) {
  // 从请求头获取或生成新的请求ID
  const requestId = req.headers['x-request-id'] as string || uuidv4();
  
  // 设置到请求对象
  req.id = requestId;
  req.startTime = Date.now();
  
  // 设置响应头
  res.setHeader('X-Request-ID', requestId);
  
  // 在响应完成时记录请求时长
  const originalSend = res.send;
  res.send = function(data) {
    const duration = Date.now() - req.startTime;
    res.setHeader('X-Response-Time', `${duration}ms`);
    return originalSend.call(this, data);
  };
  
  next();
}

/**
 * 获取当前请求的ID
 */
export function getRequestId(req: Request): string {
  return req.id || 'unknown';
}

/**
 * 为日志添加请求上下文
 */
export function withRequestContext(req: Request, data: any = {}) {
  return {
    requestId: req.id,
    method: req.method,
    url: req.url,
    ip: req.ip,
    userAgent: req.headers['user-agent'],
    userId: (req as any).user?.id,
    ...data
  };
}