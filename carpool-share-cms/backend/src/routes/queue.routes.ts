import { Router } from 'express';
import * as queueController from '../controllers/queue.controller';
import { authenticate, authorize } from '../middlewares/auth';
import { UserRole } from '../entities/User';

const router = Router();

// 所有队列管理路由都需要管理员权限
router.use(authenticate, authorize(UserRole.ADMIN));

// 获取所有队列统计
router.get('/stats', queueController.getQueuesStats);
router.get('/status', queueController.getQueuesStats);  // Alias for compatibility

// 特定队列操作
router.get('/:queueName', queueController.getQueueDetails);
router.post('/:queueName/retry', queueController.retryFailedJobs);
router.post('/:queueName/clean', queueController.cleanQueue);
router.post('/:queueName/pause', queueController.toggleQueuePause);
router.post('/:queueName/jobs', queueController.addJobToQueue);

export default router;