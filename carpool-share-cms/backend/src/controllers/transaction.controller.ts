import { Request, Response } from 'express';
import asyncHandler from 'express-async-handler';
import { AppDataSource } from '../config/database';
import { Payment, PaymentStatus } from '../entities/Payment';
import { AuthRequest } from '../middlewares/auth';
import { AppError } from '../utils/AppError';
import { Like, FindManyOptions } from 'typeorm';

export const getTransactions = asyncHandler(async (req: AuthRequest, res: Response) => {
  const paymentRepository = AppDataSource.getRepository(Payment);
  const { 
    page = 1, 
    limit = 10, 
    status, 
    search,
    startDate,
    endDate,
    sortBy = 'createdAt',
    sortOrder = 'DESC'
  } = req.query;

  const pageNumber = parseInt(page as string);
  const limitNumber = parseInt(limit as string);
  const skip = (pageNumber - 1) * limitNumber;

  const where: any = {};
  
  // For regular users, only show their own transactions
  if (req.user.role !== 'admin') {
    where.user = { id: req.user.id };
  }

  if (status) {
    where.status = status;
  }

  if (search) {
    where.transactionId = Like(`%${search}%`);
  }

  if (startDate || endDate) {
    where.createdAt = {};
    if (startDate) {
      where.createdAt.$gte = new Date(startDate as string);
    }
    if (endDate) {
      where.createdAt.$lte = new Date(endDate as string);
    }
  }

  const findOptions: FindManyOptions<Payment> = {
    where,
    relations: ['user', 'carpool'],
    skip,
    take: limitNumber,
    order: {
      [sortBy as string]: sortOrder as 'ASC' | 'DESC',
    },
  };

  const [transactions, total] = await paymentRepository.findAndCount(findOptions);

  res.json({
    success: true,
    data: {
      transactions,
      pagination: {
        page: pageNumber,
        limit: limitNumber,
        total,
        pages: Math.ceil(total / limitNumber),
      },
    },
  });
});

export const getTransactionById = asyncHandler(async (req: AuthRequest, res: Response) => {
  const paymentRepository = AppDataSource.getRepository(Payment);
  const { id } = req.params;

  const transaction = await paymentRepository.findOne({
    where: { id },
    relations: ['user', 'carpool'],
  });

  if (!transaction) {
    throw new AppError('Transaction not found', 404);
  }

  // Check if user has access to this transaction
  if (req.user.role !== 'admin' && transaction.user.id !== req.user.id) {
    throw new AppError('Access denied', 403);
  }

  res.json({
    success: true,
    data: transaction,
  });
});

export const getAllTransactions = asyncHandler(async (req: AuthRequest, res: Response) => {
  const paymentRepository = AppDataSource.getRepository(Payment);
  const { 
    page = 1, 
    limit = 10, 
    status, 
    search,
    userId,
    carpoolId,
    startDate,
    endDate,
    sortBy = 'createdAt',
    sortOrder = 'DESC'
  } = req.query;

  const pageNumber = parseInt(page as string);
  const limitNumber = parseInt(limit as string);
  const skip = (pageNumber - 1) * limitNumber;

  const queryBuilder = paymentRepository.createQueryBuilder('payment')
    .leftJoinAndSelect('payment.user', 'user')
    .leftJoinAndSelect('payment.carpool', 'carpool');

  if (status) {
    queryBuilder.andWhere('payment.status = :status', { status });
  }

  if (search) {
    queryBuilder.andWhere(
      '(payment.transactionId LIKE :search OR user.email LIKE :search OR user.name LIKE :search)',
      { search: `%${search}%` }
    );
  }

  if (userId) {
    queryBuilder.andWhere('payment.userId = :userId', { userId });
  }

  if (carpoolId) {
    queryBuilder.andWhere('payment.carpoolId = :carpoolId', { carpoolId });
  }

  if (startDate) {
    queryBuilder.andWhere('payment.createdAt >= :startDate', { 
      startDate: new Date(startDate as string) 
    });
  }

  if (endDate) {
    queryBuilder.andWhere('payment.createdAt <= :endDate', { 
      endDate: new Date(endDate as string) 
    });
  }

  queryBuilder
    .orderBy(`payment.${sortBy}`, sortOrder as 'ASC' | 'DESC')
    .skip(skip)
    .take(limitNumber);

  const [transactions, total] = await queryBuilder.getManyAndCount();

  res.json({
    success: true,
    data: {
      transactions,
      pagination: {
        page: pageNumber,
        limit: limitNumber,
        total,
        pages: Math.ceil(total / limitNumber),
      },
    },
  });
});

export const refundTransaction = asyncHandler(async (req: AuthRequest, res: Response) => {
  const paymentRepository = AppDataSource.getRepository(Payment);
  const { id } = req.params;
  const { reason } = req.body;

  const transaction = await paymentRepository.findOne({
    where: { id },
    relations: ['user', 'carpool'],
  });

  if (!transaction) {
    throw new AppError('Transaction not found', 404);
  }

  if (transaction.status !== PaymentStatus.SUCCESS) {
    throw new AppError('Only completed transactions can be refunded', 400);
  }

  if (transaction.refunded) {
    throw new AppError('Transaction has already been refunded', 400);
  }

  // Here you would integrate with your payment provider to process the refund
  // For now, we'll just update the status
  
  transaction.status = PaymentStatus.REFUNDED;
  transaction.refunded = true;
  transaction.refundReason = reason;
  transaction.refundedAt = new Date();
  transaction.refundedBy = req.user.id;

  await paymentRepository.save(transaction);

  res.json({
    success: true,
    data: {
      message: 'Transaction refunded successfully',
      transaction,
    },
  });
});