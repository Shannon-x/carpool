import winston from 'winston';
import path from 'path';
import DailyRotateFile from 'winston-daily-rotate-file';
import { Request } from 'express';

const logDirectory = process.env.LOG_FILE_PATH || './logs';

// 从全局上下文获取请求ID
let globalRequestId = '';

export function setRequestId(requestId: string) {
  globalRequestId = requestId;
}

export function clearRequestId() {
  globalRequestId = '';
}

// Custom format for better readability
const customFormat = winston.format.printf(({ timestamp, level, message, requestId, ...metadata }) => {
  const reqId = requestId || globalRequestId;
  let msg = `${timestamp} [${level}]`;
  if (reqId) {
    msg += ` [${reqId}]`;
  }
  msg += `: ${message} `;
  if (Object.keys(metadata).length > 0) {
    msg += JSON.stringify(metadata);
  }
  return msg;
});

const logFormat = winston.format.combine(
  winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
  winston.format.errors({ stack: true }),
  winston.format.splat(),
  winston.format.json()
);

const consoleFormat = winston.format.combine(
  winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
  winston.format.colorize(),
  winston.format.errors({ stack: true }),
  customFormat
);

const transports: winston.transport[] = [
  new winston.transports.Console({
    format: consoleFormat,
  }),
];

if (process.env.NODE_ENV === 'production' && process.env.LOG_FILE_ENABLED !== 'false') {
  // Daily rotate file for all logs
  const dailyRotateFileTransport = new DailyRotateFile({
    filename: path.join(logDirectory, '%DATE%-combined.log'),
    datePattern: 'YYYY-MM-DD',
    zippedArchive: true,
    maxSize: '20m',
    maxFiles: '14d',
    format: logFormat,
  });

  // Daily rotate file for error logs
  const errorFileTransport = new DailyRotateFile({
    filename: path.join(logDirectory, '%DATE%-error.log'),
    datePattern: 'YYYY-MM-DD',
    zippedArchive: true,
    maxSize: '20m',
    maxFiles: '14d',
    level: 'error',
    format: logFormat,
  });

  transports.push(dailyRotateFileTransport, errorFileTransport);
}

// 使用更简单的类型定义
export interface ExtendedLogger {
  error: (message: string, meta?: any) => void;
  warn: (message: string, meta?: any) => void;
  info: (message: string, meta?: any) => void;
  debug: (message: string, meta?: any) => void;
  verbose?: (message: string, meta?: any) => void;
  silly?: (message: string, meta?: any) => void;
  withRequest: (req: Request) => ExtendedLogger;
}

// 创建Logger实例
const loggerConfig: winston.LoggerOptions = {
  level: process.env.LOG_LEVEL || 'info',
  format: logFormat,
  transports,
  exitOnError: false,
};

// 只在文件日志启用时添加exception和rejection handlers
if (process.env.NODE_ENV === 'production' && process.env.LOG_FILE_ENABLED !== 'false') {
  loggerConfig.exceptionHandlers = [
    new winston.transports.File({
      filename: path.join(logDirectory, 'exceptions.log'),
      maxsize: 5242880,
      maxFiles: 5,
    }),
  ];
  loggerConfig.rejectionHandlers = [
    new winston.transports.File({
      filename: path.join(logDirectory, 'rejections.log'),
      maxsize: 5242880,
      maxFiles: 5,
    }),
  ];
}

const baseLogger = winston.createLogger(loggerConfig);

// 使用any类型避免类型冲突
export const logger = baseLogger as ExtendedLogger & winston.Logger;

// 添加自定义方法

// 为日志方法添加请求ID支持
['error', 'warn', 'info', 'debug'].forEach(level => {
  const originalMethod = (logger as any)[level].bind(logger);
  
  (logger as any)[level] = function(message: string, reqOrMeta?: any, meta?: any) {
    // 如果第二个参数是request对象
    if (reqOrMeta && reqOrMeta.id) {
      const requestId = reqOrMeta.id;
      return originalMethod(message, { ...meta, requestId });
    }
    // 否则作为meta对象
    return originalMethod(message, reqOrMeta);
  };
});

// 创建带请求上下文的logger
logger.withRequest = function(req: Request): ExtendedLogger & winston.Logger {
  const requestId = req.id;
  const childLogger = baseLogger.child({ requestId }) as ExtendedLogger & winston.Logger;
  childLogger.withRequest = logger.withRequest;
  return childLogger;
};

// 请求日志中间件
export const logRequest = (req: Request, res: any, next: any) => {
  const start = Date.now();
  const requestId = req.id;
  
  // 记录请求开始
  logger.info('Request started', req, {
    method: req.method,
    url: req.url,
    ip: req.ip,
    userAgent: req.get('user-agent'),
  });
  
  // 监听响应完成
  res.on('finish', () => {
    const duration = Date.now() - start;
    logger.info('Request completed', req, {
      method: req.method,
      url: req.url,
      status: res.statusCode,
      duration: `${duration}ms`,
    });
  });
  
  next();
};