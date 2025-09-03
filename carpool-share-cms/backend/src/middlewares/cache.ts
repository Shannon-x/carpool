import { Request, Response, NextFunction } from 'express';
import { redis } from '../config/redis';
import { createHash } from 'crypto';

interface CacheOptions {
  ttl?: number; // Time to live in seconds
  keyPrefix?: string;
  condition?: (req: Request) => boolean;
}

export const cache = (options: CacheOptions = {}) => {
  const { ttl = 300, keyPrefix = 'cache', condition } = options;

  return async (req: Request, res: Response, next: NextFunction) => {
    // Skip caching if condition is not met
    if (condition && !condition(req)) {
      return next();
    }

    // Skip caching for non-GET requests
    if (req.method !== 'GET') {
      return next();
    }

    // Generate cache key
    const cacheKey = generateCacheKey(req, keyPrefix);

    try {
      // Try to get cached response
      const cachedData = await redis.get(cacheKey);
      
      if (cachedData) {
        const parsed = JSON.parse(cachedData);
        res.setHeader('X-Cache', 'HIT');
        res.setHeader('X-Cache-TTL', ttl.toString());
        return res.json(parsed);
      }

      // Store original json method
      const originalJson = res.json;

      // Override json method to cache the response
      res.json = function (body: any) {
        res.json = originalJson;
        
        // Cache the response
        redis.set(cacheKey, JSON.stringify(body), 'EX', ttl).catch(err => {
          console.error('Cache set error:', err);
        });

        res.setHeader('X-Cache', 'MISS');
        res.setHeader('X-Cache-TTL', ttl.toString());
        
        return originalJson.call(this, body);
      };

      next();
    } catch (error) {
      console.error('Cache error:', error);
      next();
    }
  };
};

export const invalidateCache = async (pattern: string) => {
  try {
    const keys = await redis.keys(pattern);
    if (keys.length > 0) {
      await redis.del(...keys);
    }
  } catch (error) {
    console.error('Cache invalidation error:', error);
  }
};

function generateCacheKey(req: Request, prefix: string): string {
  const url = req.originalUrl || req.url;
  const userId = (req as any).user?.id || 'anonymous';
  const hash = createHash('md5').update(url + userId).digest('hex');
  return `${prefix}:${hash}`;
}

// Cache invalidation middleware
export const invalidateCacheMiddleware = (patterns: string[]) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    // Invalidate cache after successful mutation
    if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method)) {
      const originalJson = res.json;
      
      res.json = function (body: any) {
        res.json = originalJson;
        
        // Only invalidate cache on successful responses
        if (res.statusCode >= 200 && res.statusCode < 300) {
          Promise.all(patterns.map(pattern => invalidateCache(pattern)))
            .catch(err => console.error('Cache invalidation error:', err));
        }
        
        return originalJson.call(this, body);
      };
    }
    
    next();
  };
};