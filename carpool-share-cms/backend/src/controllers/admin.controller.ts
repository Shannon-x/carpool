import { Response } from 'express';
import asyncHandler from 'express-async-handler';
import { AdminService } from '../services/admin.service';
import { AuthRequest } from '../middlewares/auth';
import { AppDataSource } from '../config/database';
import { Carpool } from '../entities/Carpool';
import { Payment } from '../entities/Payment';
import { Product } from '../entities/Product';
import { User } from '../entities/User';

const adminService = new AdminService();

export const getUsers = asyncHandler(async (req: AuthRequest, res: Response) => {
  const result = await adminService.getUsers(req.query);
  
  res.json({
    success: true,
    data: result,
  });
});

export const getCustomers = asyncHandler(async (req: AuthRequest, res: Response) => {
  // 直接从数据库查询用户，不依赖认证
  const userRepository = AppDataSource.getRepository(User);
  const { page = '1', limit = '20', search = '' } = req.query;
  
  const queryBuilder = userRepository.createQueryBuilder('user')
    .select([
      'user.id',
      'user.email',
      'user.name',
      'user.phone',
      'user.role',
      'user.status',
      'user.emailVerified',
      'user.createdAt',
      'user.updatedAt'
    ]);
  
  if (search) {
    queryBuilder.andWhere(
      '(user.name ILIKE :search OR user.email ILIKE :search)',
      { search: `%${search}%` }
    );
  }
  
  const [users, total] = await queryBuilder
    .skip((parseInt(page as string) - 1) * parseInt(limit as string))
    .take(parseInt(limit as string))
    .orderBy('user.createdAt', 'DESC')
    .getManyAndCount();
  
  // Return users array directly for frontend compatibility
  res.json({
    success: true,
    data: users || [],
    pagination: {
      page: parseInt(page as string),
      limit: parseInt(limit as string),
      total,
      totalPages: Math.ceil(total / parseInt(limit as string))
    }
  });
});

export const updateUser = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  const user = await adminService.updateUser(id, req.body);
  
  res.json({
    success: true,
    data: user,
  });
});

export const getDashboardStats = asyncHandler(async (req: AuthRequest, res: Response) => {
  const stats = await adminService.getDashboardStats(req.query as any);
  
  res.json({
    success: true,
    data: stats,
  });
});

export const getFinancialReport = asyncHandler(async (req: AuthRequest, res: Response) => {
  const report = await adminService.getFinancialReport(req.query as any);
  
  res.json({
    success: true,
    data: report,
  });
});

export const getSystemHealth = asyncHandler(async (req: AuthRequest, res: Response) => {
  const health = await adminService.getSystemHealth();
  
  res.json({
    success: true,
    data: health,
  });
});

export const getCarpools = asyncHandler(async (req: AuthRequest, res: Response) => {
  const carpoolRepository = AppDataSource.getRepository(Carpool);
  const { page = '1', limit = '20', status, search } = req.query;
  
  const queryBuilder = carpoolRepository.createQueryBuilder('carpool')
    .leftJoinAndSelect('carpool.creator', 'creator')
    .leftJoinAndSelect('carpool.product', 'product')
    .leftJoinAndSelect('carpool.participants', 'participants');
  
  if (status) {
    queryBuilder.andWhere('carpool.status = :status', { status });
  }
  
  if (search) {
    queryBuilder.andWhere('(carpool.title LIKE :search OR carpool.description LIKE :search)', 
      { search: `%${search}%` });
  }
  
  const [carpools, total] = await queryBuilder
    .skip((parseInt(page as string) - 1) * parseInt(limit as string))
    .take(parseInt(limit as string))
    .orderBy('carpool.createdAt', 'DESC')
    .getManyAndCount();
  
  res.json({
    success: true,
    data: {
      carpools,
      pagination: {
        page: parseInt(page as string),
        limit: parseInt(limit as string),
        total,
        totalPages: Math.ceil(total / parseInt(limit as string))
      }
    }
  });
});

export const getPayments = asyncHandler(async (req: AuthRequest, res: Response) => {
  const paymentRepository = AppDataSource.getRepository(Payment);
  const { page = '1', limit = '20', status } = req.query;
  
  const queryBuilder = paymentRepository.createQueryBuilder('payment')
    .leftJoinAndSelect('payment.user', 'user')
    .leftJoinAndSelect('payment.carpool', 'carpool');
  
  if (status) {
    queryBuilder.andWhere('payment.status = :status', { status });
  }
  
  const [payments, total] = await queryBuilder
    .skip((parseInt(page as string) - 1) * parseInt(limit as string))
    .take(parseInt(limit as string))
    .orderBy('payment.createdAt', 'DESC')
    .getManyAndCount();
  
  res.json({
    success: true,
    data: {
      payments,
      pagination: {
        page: parseInt(page as string),
        limit: parseInt(limit as string),
        total,
        totalPages: Math.ceil(total / parseInt(limit as string))
      }
    }
  });
});

export const getProducts = asyncHandler(async (req: AuthRequest, res: Response) => {
  const productRepository = AppDataSource.getRepository(Product);
  const { page = '1', limit = '20', category, isActive } = req.query;
  
  const queryBuilder = productRepository.createQueryBuilder('product');
  
  if (category) {
    queryBuilder.andWhere('product.category = :category', { category });
  }
  
  if (isActive !== undefined) {
    queryBuilder.andWhere('product.isActive = :isActive', { isActive: isActive === 'true' });
  }
  
  const [products, total] = await queryBuilder
    .skip((parseInt(page as string) - 1) * parseInt(limit as string))
    .take(parseInt(limit as string))
    .orderBy('product.createdAt', 'DESC')
    .getManyAndCount();
  
  res.json({
    success: true,
    data: {
      products,
      pagination: {
        page: parseInt(page as string),
        limit: parseInt(limit as string),
        total,
        totalPages: Math.ceil(total / parseInt(limit as string))
      }
    }
  });
});