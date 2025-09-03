import { Request, Response, NextFunction } from 'express';
import { ValidationError } from 'class-validator';
import { QueryFailedError } from 'typeorm';
import { JsonWebTokenError, TokenExpiredError } from 'jsonwebtoken';
import { logger } from '../utils/logger';
import { getRequestId, withRequestContext } from './requestId';

// 自定义错误类
export class AppError extends Error {
  constructor(
    public message: string,
    public statusCode: number = 500,
    public code?: string,
    public details?: any
  ) {
    super(message);
    this.name = 'AppError';
    Error.captureStackTrace(this, this.constructor);
  }
}

export class BadRequestError extends AppError {
  constructor(message: string, details?: any) {
    super(message, 400, 'BAD_REQUEST', details);
  }
}

export class UnauthorizedError extends AppError {
  constructor(message: string = 'Unauthorized') {
    super(message, 401, 'UNAUTHORIZED');
  }
}

export class ForbiddenError extends AppError {
  constructor(message: string = 'Forbidden') {
    super(message, 403, 'FORBIDDEN');
  }
}

export class NotFoundError extends AppError {
  constructor(resource: string) {
    super(`${resource} not found`, 404, 'NOT_FOUND');
  }
}

export class ConflictError extends AppError {
  constructor(message: string) {
    super(message, 409, 'CONFLICT');
  }
}

/**
 * 统一的错误处理中间件
 */
export const errorHandler = (
  err: any,
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  // 获取请求ID
  const requestId = getRequestId(req);
  
  // 准备错误响应
  let statusCode = 500;
  let errorResponse: any = {
    success: false,
    timestamp: new Date().toISOString(),
    requestId,
    path: req.path,
    method: req.method,
  };

  // 处理不同类型的错误
  if (err instanceof AppError) {
    // 自定义应用错误
    statusCode = err.statusCode;
    errorResponse.error = {
      code: err.code,
      message: err.message,
      details: err.details,
    };
  } else if (err.name === 'ValidationError' && err.errors) {
    // class-validator 验证错误
    statusCode = 422;
    errorResponse.error = {
      code: 'VALIDATION_ERROR',
      message: 'Validation failed',
      details: err.errors,
    };
  } else if (err.code && err.code.startsWith('23')) {
    // PostgreSQL 错误
    statusCode = 400;
    errorResponse.error = {
      code: 'DATABASE_ERROR',
      message: formatDatabaseError(err),
    };
  } else if (err.name === 'TokenExpiredError') {
    // JWT token 过期
    statusCode = 401;
    errorResponse.error = {
      code: 'TOKEN_EXPIRED',
      message: 'Authentication token has expired',
    };
  } else if (err.name === 'JsonWebTokenError') {
    // JWT token 无效
    statusCode = 401;
    errorResponse.error = {
      code: 'INVALID_TOKEN',
      message: 'Invalid authentication token',
    };
  } else {
    // 未知错误
    errorResponse.error = {
      code: 'INTERNAL_ERROR',
      message: process.env.NODE_ENV === 'production' 
        ? 'An unexpected error occurred' 
        : err.message,
    };
  }

  // 在开发环境添加堆栈信息
  if (process.env.NODE_ENV === 'development') {
    errorResponse.error.stack = err.stack;
  }

  // 记录错误日志
  const logContext = withRequestContext(req, {
    error: err.message,
    stack: err.stack,
    statusCode,
  });

  if (statusCode >= 500) {
    logger.error('Server Error:', logContext);
  } else if (statusCode >= 400) {
    logger.warn('Client Error:', logContext);
  }

  // 发送错误响应
  res.status(statusCode).json(errorResponse);
};

/**
 * 格式化数据库错误
 */
function formatDatabaseError(error: any): string {
  const message = error.message || '';
  const code = error.code || '';
  
  // 处理常见的数据库错误
  if (code === '23505' || message.includes('duplicate key')) {
    const match = message.match(/Key \((.*?)\)=/i);
    const field = match ? match[1] : 'field';
    return `${field} already exists`;
  }
  
  if (code === '23503' || message.includes('violates foreign key')) {
    return 'Referenced resource does not exist';
  }
  
  if (code === '23502' || message.includes('violates not-null')) {
    const match = message.match(/column "(.*?)"/i);
    const field = match ? match[1] : 'field';
    return `${field} is required`;
  }
  
  // 默认消息
  return 'Database operation failed';
}