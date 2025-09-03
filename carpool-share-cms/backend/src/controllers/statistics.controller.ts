import { Request, Response } from 'express';
import asyncHandler from 'express-async-handler';
import { AppDataSource } from '../config/database';
import { Carpool, CarpoolStatus } from '../entities/Carpool';
import { User, UserStatus } from '../entities/User';
import { Payment, PaymentStatus } from '../entities/Payment';
import { AuthRequest } from '../middlewares/auth';
import { Between, MoreThanOrEqual } from 'typeorm';

export const getOverview = asyncHandler(async (req: AuthRequest, res: Response) => {
  const carpoolRepository = AppDataSource.getRepository(Carpool);
  const userRepository = AppDataSource.getRepository(User);
  const paymentRepository = AppDataSource.getRepository(Payment);

  const [totalCarpools, activeCarpools, totalUsers, totalRevenue] = await Promise.all([
    carpoolRepository.count(),
    carpoolRepository.count({ where: { status: CarpoolStatus.ACTIVE } }),
    userRepository.count(),
    paymentRepository
      .createQueryBuilder('payment')
      .select('SUM(payment.amount)', 'total')
      .where('payment.status = :status', { status: PaymentStatus.SUCCESS })
      .getRawOne(),
  ]);

  res.json({
    success: true,
    data: {
      totalCarpools,
      activeCarpools,
      totalUsers,
      totalRevenue: totalRevenue?.total || 0,
    },
  });
});

export const getRevenue = asyncHandler(async (req: AuthRequest, res: Response) => {
  const paymentRepository = AppDataSource.getRepository(Payment);
  const { period = '30d' } = req.query;

  let startDate = new Date();
  switch (period) {
    case '7d':
      startDate.setDate(startDate.getDate() - 7);
      break;
    case '30d':
      startDate.setDate(startDate.getDate() - 30);
      break;
    case '90d':
      startDate.setDate(startDate.getDate() - 90);
      break;
    case '1y':
      startDate.setFullYear(startDate.getFullYear() - 1);
      break;
  }

  const revenueData = await paymentRepository
    .createQueryBuilder('payment')
    .select('DATE(payment.createdAt)', 'date')
    .addSelect('SUM(payment.amount)', 'amount')
    .where('payment.status = :status', { status: PaymentStatus.SUCCESS })
    .andWhere('payment.createdAt >= :startDate', { startDate })
    .groupBy('DATE(payment.createdAt)')
    .orderBy('date', 'ASC')
    .getRawMany();

  res.json({
    success: true,
    data: {
      period,
      revenue: revenueData,
    },
  });
});

export const getUserGrowth = asyncHandler(async (req: AuthRequest, res: Response) => {
  const userRepository = AppDataSource.getRepository(User);
  const { period = '30d' } = req.query;

  let startDate = new Date();
  switch (period) {
    case '7d':
      startDate.setDate(startDate.getDate() - 7);
      break;
    case '30d':
      startDate.setDate(startDate.getDate() - 30);
      break;
    case '90d':
      startDate.setDate(startDate.getDate() - 90);
      break;
    case '1y':
      startDate.setFullYear(startDate.getFullYear() - 1);
      break;
  }

  const growthData = await userRepository
    .createQueryBuilder('user')
    .select('DATE(user.createdAt)', 'date')
    .addSelect('COUNT(*)', 'count')
    .where('user.createdAt >= :startDate', { startDate })
    .groupBy('DATE(user.createdAt)')
    .orderBy('date', 'ASC')
    .getRawMany();

  res.json({
    success: true,
    data: {
      period,
      growth: growthData,
    },
  });
});

export const getCarpoolStats = asyncHandler(async (req: AuthRequest, res: Response) => {
  const carpoolRepository = AppDataSource.getRepository(Carpool);

  const stats = await carpoolRepository
    .createQueryBuilder('carpool')
    .select('carpool.status', 'status')
    .addSelect('COUNT(*)', 'count')
    .groupBy('carpool.status')
    .getRawMany();

  const totalSeats = await carpoolRepository
    .createQueryBuilder('carpool')
    .select('SUM(carpool.totalSeats)', 'total')
    .getRawOne();

  const occupiedSeats = await AppDataSource
    .createQueryBuilder()
    .select('COUNT(*)', 'count')
    .from('carpool_participants', 'cp')
    .where('cp.status = :status', { status: 'active' })
    .getRawOne();

  res.json({
    success: true,
    data: {
      statusBreakdown: stats,
      totalSeats: totalSeats?.total || 0,
      occupiedSeats: occupiedSeats?.count || 0,
      occupancyRate: totalSeats?.total ? (occupiedSeats?.count / totalSeats.total) * 100 : 0,
    },
  });
});

export const getDetailedStats = asyncHandler(async (req: AuthRequest, res: Response) => {
  // This is for admin only, provides more detailed statistics
  const carpoolRepository = AppDataSource.getRepository(Carpool);
  const userRepository = AppDataSource.getRepository(User);
  const paymentRepository = AppDataSource.getRepository(Payment);

  const [
    totalCarpools,
    activeCarpools,
    completedCarpools,
    cancelledCarpools,
    totalUsers,
    activeUsers,
    totalPayments,
    pendingPayments,
    completedPayments,
    totalRevenue,
    monthlyRevenue,
  ] = await Promise.all([
    carpoolRepository.count(),
    carpoolRepository.count({ where: { status: CarpoolStatus.ACTIVE } }),
    carpoolRepository.count({ where: { status: CarpoolStatus.EXPIRED } }),
    carpoolRepository.count({ where: { status: CarpoolStatus.CANCELLED } }),
    userRepository.count(),
    userRepository.count({ where: { status: UserStatus.ACTIVE } }),
    paymentRepository.count(),
    paymentRepository.count({ where: { status: PaymentStatus.PENDING } }),
    paymentRepository.count({ where: { status: PaymentStatus.SUCCESS } }),
    paymentRepository
      .createQueryBuilder('payment')
      .select('SUM(payment.amount)', 'total')
      .where('payment.status = :status', { status: PaymentStatus.SUCCESS })
      .getRawOne(),
    paymentRepository
      .createQueryBuilder('payment')
      .select('SUM(payment.amount)', 'total')
      .where('payment.status = :status', { status: PaymentStatus.SUCCESS })
      .andWhere('payment.createdAt >= :startDate', {
        startDate: new Date(new Date().setDate(1)),
      })
      .getRawOne(),
  ]);

  res.json({
    success: true,
    data: {
      carpools: {
        total: totalCarpools,
        active: activeCarpools,
        completed: completedCarpools,
        cancelled: cancelledCarpools,
      },
      users: {
        total: totalUsers,
        active: activeUsers,
      },
      payments: {
        total: totalPayments,
        pending: pendingPayments,
        completed: completedPayments,
      },
      revenue: {
        total: totalRevenue?.total || 0,
        monthly: monthlyRevenue?.total || 0,
      },
    },
  });
});