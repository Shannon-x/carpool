import { Router } from 'express';
import * as userController from '../controllers/user.controller';

const router = Router();

// 公共端点，不需要认证
router.get('/customers', userController.getPublicCustomers);

export default router;