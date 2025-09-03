import { Router, Request, Response, NextFunction } from 'express';
import * as carpoolController from '../controllers/carpool.controller';
import { authenticate, authenticateOptional } from '../middlewares/auth';
import { validate, validateQuery } from '../middlewares/validation';
import {
  createCarpoolSchema,
  updateCarpoolSchema,
  carpoolQuerySchema,
  joinCarpoolSchema,
} from '../validators/carpool.validator';
import { logger } from '../utils/logger';

const router = Router();

// 公开访问端点 - 可选认证
// 如果用户已登录，可以显示更多信息
router.get(
  '/public',
  authenticateOptional,
  validateQuery(carpoolQuerySchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      // 设置一个标识表示这是公开访问
      req.query.publicAccess = 'true';
      await carpoolController.getCarpools(req, res, next);
    } catch (error) {
      next(error);
    }
  }
);

// 受保护的端点 - 需要认证
const protectedRouter = Router();
protectedRouter.use(authenticate);

protectedRouter.get(
  '/',
  validateQuery(carpoolQuerySchema),
  carpoolController.getCarpools
);

protectedRouter.get('/my', carpoolController.getUserCarpools);

protectedRouter.get('/:id', carpoolController.getCarpoolDetails);

protectedRouter.post(
  '/',
  validate(createCarpoolSchema),
  carpoolController.createCarpool
);

protectedRouter.put(
  '/:id',
  validate(updateCarpoolSchema),
  carpoolController.updateCarpool
);

protectedRouter.post(
  '/:id/join',
  validate(joinCarpoolSchema),
  carpoolController.joinCarpool
);

protectedRouter.post('/:id/leave', carpoolController.leaveCarpool);

protectedRouter.delete(
  '/:id/participants/:participantId',
  carpoolController.removeParticipant
);

// 合并路由
router.use('/', protectedRouter);

export default router;