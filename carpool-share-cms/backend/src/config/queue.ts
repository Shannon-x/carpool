import Bull from 'bull';
import { redis } from './redis';

// 简化的队列配置 - 使用同一个Redis实例，不同的key前缀
const defaultJobOptions: Bull.JobOptions = {
  removeOnComplete: true,
  removeOnFail: false,
  attempts: 3,
  backoff: {
    type: 'exponential',
    delay: 2000,
  },
};

// 创建队列 - 使用同一个Redis连接
const createQueue = (name: string): Bull.Queue => {
  return new Bull(name, {
    redis: {
      host: process.env.REDIS_HOST || 'localhost',
      port: parseInt(process.env.REDIS_PORT || '6379'),
      password: process.env.REDIS_PASSWORD,
      db: parseInt(process.env.REDIS_DB || '0'),
    },
    defaultJobOptions,
  });
};

// 导出队列实例
export const emailQueue = createQueue('email');
export const notificationQueue = createQueue('notification');
export const paymentQueue = createQueue('payment');
export const scheduledQueue = createQueue('scheduled');

// 队列事件监听器（简化版）
export const setupQueueListeners = (queue: Bull.Queue, queueName: string) => {
  queue.on('failed', (job, err) => {
    console.error(`[${queueName}] Job ${job.id} failed:`, err);
  });

  queue.on('error', (error) => {
    console.error(`[${queueName}] Queue error:`, error);
  });

  // 定期清理任务
  setInterval(() => {
    queue.clean(1000 * 60 * 60 * 24, 'completed'); // 清理24小时前完成的任务
    queue.clean(1000 * 60 * 60 * 24 * 7, 'failed'); // 清理7天前失败的任务
  }, 1000 * 60 * 60); // 每小时清理一次
};

// 获取队列统计信息
export const getQueueStats = async (queue: Bull.Queue) => {
  const [waiting, active, completed, failed] = await Promise.all([
    queue.getWaitingCount(),
    queue.getActiveCount(),
    queue.getCompletedCount(),
    queue.getFailedCount(),
  ]);

  return {
    waiting,
    active,
    completed,
    failed,
    total: waiting + active + completed + failed,
  };
};

// 优雅关闭队列
export const gracefulShutdown = async () => {
  console.log('Closing queue connections...');
  
  await Promise.all([
    emailQueue.close(),
    notificationQueue.close(),
    paymentQueue.close(),
    scheduledQueue.close(),
  ]);
  
  console.log('All queue connections closed');
};