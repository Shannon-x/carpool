import { Request, Response } from 'express';
import asyncHandler from 'express-async-handler';
import { AppDataSource } from '../config/database';
import { User, UserStatus } from '../entities/User';
import { Carpool } from '../entities/Carpool';
import { Payment } from '../entities/Payment';
import { AuthRequest } from '../middlewares/auth';
import { AppError } from '../utils/AppError';
import { Like } from 'typeorm';
import bcrypt from 'bcryptjs';

export const getProfile = asyncHandler(async (req: AuthRequest, res: Response) => {
  const userRepository = AppDataSource.getRepository(User);
  
  const user = await userRepository.findOne({
    where: { id: req.user.id },
    select: {
      id: true,
      email: true,
      name: true,
      phone: true,
      avatar: true,
      role: true,
      status: true,
      emailVerified: true,
      phoneVerified: true,
      createdAt: true,
      updatedAt: true,
      emailNotifications: true,
      telegramNotifications: true,
      telegramId: true,
      telegramUsername: true,
    },
  });

  if (!user) {
    throw new AppError('User not found', 404);
  }

  res.json({
    success: true,
    data: user,
  });
});

export const updateProfile = asyncHandler(async (req: AuthRequest, res: Response) => {
  const userRepository = AppDataSource.getRepository(User);
  const { name, phone, avatar, emailNotifications, telegramNotifications } = req.body;

  const user = await userRepository.findOne({
    where: { id: req.user.id },
  });

  if (!user) {
    throw new AppError('User not found', 404);
  }

  // Update fields
  if (name !== undefined) user.name = name;
  if (phone !== undefined) user.phone = phone;
  if (avatar !== undefined) user.avatar = avatar;
  if (emailNotifications !== undefined) user.emailNotifications = emailNotifications;
  if (telegramNotifications !== undefined) user.telegramNotifications = telegramNotifications;

  await userRepository.save(user);

  res.json({
    success: true,
    data: user,
  });
});

export const getMyCarpools = asyncHandler(async (req: AuthRequest, res: Response) => {
  const carpoolRepository = AppDataSource.getRepository(Carpool);
  
  const carpools = await carpoolRepository
    .createQueryBuilder('carpool')
    .leftJoinAndSelect('carpool.product', 'product')
    .leftJoinAndSelect('carpool.participants', 'participants')
    .leftJoinAndSelect('carpool.creator', 'creator')
    .where('carpool.creatorId = :userId', { userId: req.user.id })
    .orderBy('carpool.createdAt', 'DESC')
    .getMany();

  res.json({
    success: true,
    data: carpools,
  });
});

export const getMyPayments = asyncHandler(async (req: AuthRequest, res: Response) => {
  const paymentRepository = AppDataSource.getRepository(Payment);
  
  const payments = await paymentRepository.find({
    where: { user: { id: req.user.id } },
    relations: ['carpool', 'carpool.product'],
    order: { createdAt: 'DESC' },
  });

  res.json({
    success: true,
    data: payments,
  });
});

// Admin functions
export const getAllUsers = asyncHandler(async (req: Request, res: Response) => {
  const userRepository = AppDataSource.getRepository(User);
  const { 
    page = 1, 
    limit = 10, 
    search, 
    status,
    role,
    sortBy = 'createdAt',
    sortOrder = 'DESC'
  } = req.query;

  const pageNumber = parseInt(page as string);
  const limitNumber = parseInt(limit as string);
  const skip = (pageNumber - 1) * limitNumber;

  const queryBuilder = userRepository.createQueryBuilder('user');

  if (search) {
    queryBuilder.where(
      '(user.email LIKE :search OR user.name LIKE :search OR user.phone LIKE :search)',
      { search: `%${search}%` }
    );
  }

  if (status) {
    queryBuilder.andWhere('user.status = :status', { status });
  }

  if (role) {
    queryBuilder.andWhere('user.role = :role', { role });
  }

  queryBuilder
    .select([
      'user.id',
      'user.email',
      'user.name',
      'user.phone',
      'user.avatar',
      'user.role',
      'user.status',
      'user.emailVerified',
      'user.phoneVerified',
      'user.lastLoginAt',
      'user.createdAt',
      'user.updatedAt',
    ])
    .orderBy(`user.${sortBy}`, sortOrder as 'ASC' | 'DESC')
    .skip(skip)
    .take(limitNumber);

  const [users, total] = await queryBuilder.getManyAndCount();

  res.json({
    success: true,
    data: users, // 返回数组，兼容前端
    pagination: {
      page: pageNumber,
      limit: limitNumber,
      total,
      pages: Math.ceil(total / limitNumber),
    },
  });
});

export const getUserById = asyncHandler(async (req: Request, res: Response) => {
  const userRepository = AppDataSource.getRepository(User);
  const { id } = req.params;

  const user = await userRepository.findOne({
    where: { id },
    select: {
      id: true,
      email: true,
      name: true,
      phone: true,
      avatar: true,
      role: true,
      status: true,
      emailVerified: true,
      phoneVerified: true,
      createdAt: true,
      updatedAt: true,
      lastLoginAt: true,
      emailNotifications: true,
      telegramNotifications: true,
      telegramId: true,
      telegramUsername: true,
    },
  });

  if (!user) {
    throw new AppError('User not found', 404);
  }

  res.json({
    success: true,
    data: user,
  });
});

export const createUser = asyncHandler(async (req: Request, res: Response) => {
  const userRepository = AppDataSource.getRepository(User);
  const { email, password, name, phone, role } = req.body;

  // Check if user already exists
  const existingUser = await userRepository.findOne({
    where: { email },
  });

  if (existingUser) {
    throw new AppError('User with this email already exists', 400);
  }

  const user = userRepository.create({
    email,
    password,
    name,
    phone,
    role: role || 'user',
    emailVerified: true, // Admin-created users are pre-verified
  });

  await userRepository.save(user);

  res.status(201).json({
    success: true,
    data: user,
  });
});

export const updateUser = asyncHandler(async (req: Request, res: Response) => {
  const userRepository = AppDataSource.getRepository(User);
  const { id } = req.params;
  const { name, phone, role, status, emailVerified, phoneVerified } = req.body;

  const user = await userRepository.findOne({
    where: { id },
  });

  if (!user) {
    throw new AppError('User not found', 404);
  }

  // Update fields
  if (name !== undefined) user.name = name;
  if (phone !== undefined) user.phone = phone;
  if (role !== undefined) user.role = role;
  if (status !== undefined) user.status = status;
  if (emailVerified !== undefined) user.emailVerified = emailVerified;
  if (phoneVerified !== undefined) user.phoneVerified = phoneVerified;

  await userRepository.save(user);

  res.json({
    success: true,
    data: user,
  });
});

export const deleteUser = asyncHandler(async (req: Request, res: Response) => {
  const userRepository = AppDataSource.getRepository(User);
  const { id } = req.params;

  const user = await userRepository.findOne({
    where: { id },
  });

  if (!user) {
    throw new AppError('User not found', 404);
  }

  // Prevent deleting admin users
  if (user.role === 'admin') {
    throw new AppError('Cannot delete admin users', 403);
  }

  await userRepository.remove(user);

  res.json({
    success: true,
    data: {
      message: 'User deleted successfully',
    },
  });
});

export const suspendUser = asyncHandler(async (req: Request, res: Response) => {
  const userRepository = AppDataSource.getRepository(User);
  const { id } = req.params;
  const { reason } = req.body;

  const user = await userRepository.findOne({
    where: { id },
  });

  if (!user) {
    throw new AppError('User not found', 404);
  }

  if (user.role === 'admin') {
    throw new AppError('Cannot suspend admin users', 403);
  }

  user.status = UserStatus.SUSPENDED;
  await userRepository.save(user);

  res.json({
    success: true,
    data: {
      message: 'User suspended successfully',
      user,
    },
  });
});

export const activateUser = asyncHandler(async (req: Request, res: Response) => {
  const userRepository = AppDataSource.getRepository(User);
  const { id } = req.params;

  const user = await userRepository.findOne({
    where: { id },
  });

  if (!user) {
    throw new AppError('User not found', 404);
  }

  user.status = UserStatus.ACTIVE;
  await userRepository.save(user);

  res.json({
    success: true,
    data: {
      message: 'User activated successfully',
      user,
    },
  });
});

export const getPublicCustomers = asyncHandler(async (req: Request, res: Response) => {
  const userRepository = AppDataSource.getRepository(User);
  const { 
    page = '1', 
    limit = '20', 
    search = ''
  } = req.query;

  const pageNumber = parseInt(page as string);
  const limitNumber = parseInt(limit as string);
  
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
    queryBuilder.where(
      '(user.name ILIKE :search OR user.email ILIKE :search)',
      { search: `%${search}%` }
    );
  }

  const [users, total] = await queryBuilder
    .skip((pageNumber - 1) * limitNumber)
    .take(limitNumber)
    .orderBy('user.createdAt', 'DESC')
    .getManyAndCount();

  // 返回数组格式，兼容前端
  res.json({
    success: true,
    data: users,
    pagination: {
      page: pageNumber,
      limit: limitNumber,
      total,
      totalPages: Math.ceil(total / limitNumber)
    }
  });
});