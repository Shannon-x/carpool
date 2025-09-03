import rateLimit from 'express-rate-limit';
import { Request } from 'express';
import { redis } from '../config/redis';
import { logger } from '../utils/logger';

// Custom key generator that works with any proxy/CDN
const getClientIdentifier = (req: Request): string => {
  // Priority order for identifying clients:
  // 1. CF-Connecting-IP (Cloudflare)
  // 2. X-Real-IP (common nginx setup)
  // 3. X-Forwarded-For (standard proxy header)
  // 4. Direct connection IP
  
  const cfIp = req.headers['cf-connecting-ip'];
  const realIp = req.headers['x-real-ip'];
  const xForwardedFor = req.headers['x-forwarded-for'];
  
  let clientIp: string;
  
  if (cfIp && typeof cfIp === 'string') {
    clientIp = cfIp;
  } else if (realIp && typeof realIp === 'string') {
    clientIp = realIp;
  } else if (xForwardedFor && typeof xForwardedFor === 'string') {
    // X-Forwarded-For can contain multiple IPs, take the first one
    clientIp = xForwardedFor.split(',')[0].trim();
  } else {
    clientIp = req.ip || req.connection.remoteAddress || 'unknown';
  }
  
  return clientIp;
};

export const rateLimiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '900000'),
  max: parseInt(process.env.RATE_LIMIT_MAX || '100'),
  message: 'Too many requests from this IP, please try again later.',
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: getClientIdentifier,
  skip: (req: Request) => {
    // Skip rate limiting for health checks
    return req.path === '/health';
  },
  handler: (req, res) => {
    logger.warn(`Rate limit exceeded for IP: ${getClientIdentifier(req)}`);
    res.status(429).json({
      success: false,
      error: 'Too many requests from this IP, please try again later.'
    });
  },
  store: {
    incr: async (key: string) => {
      const current = await redis.incr(key);
      await redis.expire(key, 900);
      return current;
    },
    decrement: async (key: string) => {
      const current = await redis.decr(key);
      return current;
    },
    resetKey: async (key: string) => {
      await redis.del(key);
    },
  },
});

export const authRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  message: 'Too many authentication attempts, please try again later.',
  skipSuccessfulRequests: true,
  keyGenerator: getClientIdentifier,
  handler: (req, res) => {
    logger.warn(`Auth rate limit exceeded for IP: ${getClientIdentifier(req)}`);
    res.status(429).json({
      success: false,
      error: 'Too many authentication attempts, please try again later.'
    });
  },
});