import Redis from 'ioredis';
import dotenv from 'dotenv';

dotenv.config();

// 简化的Redis配置 - 适用于本地外部Redis
const redisConfig = {
  host: process.env.REDIS_HOST || 'localhost',
  port: parseInt(process.env.REDIS_PORT || '6379'),
  password: process.env.REDIS_PASSWORD || undefined,
  db: parseInt(process.env.REDIS_DB || '0'),
  retryStrategy: (times: number) => {
    const delay = Math.min(times * 50, 2000);
    return delay;
  },
};

// 创建Redis客户端
export const redis = new Redis(redisConfig);

// Redis事件监听
redis.on('connect', () => {
  console.log('Redis connected successfully');
});

redis.on('error', (err) => {
  console.error('Redis connection error:', err);
});

redis.on('close', () => {
  console.log('Redis connection closed');
});

// 导出相同的实例用于队列和缓存（简化配置）
export const queueRedis = redis;
export const cacheRedis = redis;

// 优雅关闭Redis连接
export const closeAllRedisConnections = async () => {
  console.log('Closing Redis connection...');
  await redis.quit();
  console.log('Redis connection closed');
};