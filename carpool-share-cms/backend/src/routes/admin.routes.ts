import { Router } from 'express';
import * as adminController from '../controllers/admin.controller';
import { authenticate, authorize } from '../middlewares/auth';
import { validate, validateQuery } from '../middlewares/validation';
import { userQuerySchema, updateUserSchema, statsQuerySchema } from '../validators/admin.validator';
import { UserRole } from '../entities/User';

const router = Router();

// 所有管理路由都需要管理员权限
router.use(authenticate, authorize(UserRole.ADMIN));

// Dashboard
router.get('/dashboard', adminController.getDashboardStats);

// 用户管理
router.get('/users', validateQuery(userQuerySchema), adminController.getUsers);
router.get('/customers', validateQuery(userQuerySchema), adminController.getCustomers); // Alias for frontend compatibility
router.put('/users/:id', validate(updateUserSchema), adminController.updateUser);

// Carpools
router.get('/carpools', adminController.getCarpools);

// Payments
router.get('/payments', adminController.getPayments);

// Products
router.get('/products', adminController.getProducts);

// 统计数据
router.get('/stats/dashboard', validateQuery(statsQuerySchema), adminController.getDashboardStats);
router.get('/stats/financial', validateQuery(statsQuerySchema), adminController.getFinancialReport);

// 系统健康检查
router.get('/health', adminController.getSystemHealth);

export default router;