import { AppDataSource } from '../config/database';
import { User, UserRole, UserStatus } from '../entities/User';
import { Carpool, CarpoolStatus } from '../entities/Carpool';
import { Payment, PaymentStatus } from '../entities/Payment';
import { Product } from '../entities/Product';
import { Participant, ParticipantStatus } from '../entities/Participant';
import { AppError } from '../utils/AppError';
import dayjs from 'dayjs';

export class AdminService {
  private userRepository = AppDataSource.getRepository(User);
  private carpoolRepository = AppDataSource.getRepository(Carpool);
  private paymentRepository = AppDataSource.getRepository(Payment);
  private productRepository = AppDataSource.getRepository(Product);
  private participantRepository = AppDataSource.getRepository(Participant);

  async getUsers(query: any) {
    const {
      page = 1,
      limit = 20,
      search,
      role,
      status,
      emailVerified,
      sortBy = 'createdAt',
      sortOrder = 'DESC',
    } = query;

    const queryBuilder = this.userRepository.createQueryBuilder('user');

    if (search) {
      queryBuilder.andWhere(
        '(user.name ILIKE :search OR user.email ILIKE :search OR user.phone ILIKE :search)',
        { search: `%${search}%` }
      );
    }

    if (role) {
      queryBuilder.andWhere('user.role = :role', { role });
    }

    if (status) {
      queryBuilder.andWhere('user.status = :status', { status });
    }

    if (emailVerified !== undefined) {
      queryBuilder.andWhere('user.emailVerified = :emailVerified', { emailVerified });
    }

    queryBuilder
      .orderBy(`user.${sortBy}`, sortOrder)
      .skip((page - 1) * limit)
      .take(limit);

    const [users, total] = await queryBuilder.getManyAndCount();

    return {
      users: users.map(user => {
        const { password, ...userWithoutPassword } = user;
        return userWithoutPassword;
      }),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async updateUser(userId: string, data: Partial<User>) {
    const user = await this.userRepository.findOne({
      where: { id: userId },
    });

    if (!user) {
      throw new AppError('User not found', 404);
    }

    // 防止通过API修改密码
    delete data.password;

    Object.assign(user, data);
    await this.userRepository.save(user);

    const { password, ...userWithoutPassword } = user;
    return userWithoutPassword;
  }

  async getDashboardStats(query: { startDate?: Date; endDate?: Date; period?: string }) {
    const { startDate = dayjs().startOf('month').toDate(), endDate = new Date() } = query;

    // 用户统计
    const totalUsers = await this.userRepository.count();
    const activeUsers = await this.userRepository.count({
      where: { status: UserStatus.ACTIVE },
    });
    const verifiedUsers = await this.userRepository.count({
      where: { emailVerified: true },
    });

    // 拼车统计
    const totalCarpools = await this.carpoolRepository.count();
    const activeCarpools = await this.carpoolRepository.count({
      where: { status: CarpoolStatus.ACTIVE },
    });
    const totalParticipants = await this.participantRepository.count({
      where: { status: ParticipantStatus.ACTIVE },
    });

    // 支付统计
    const paymentStats = await this.paymentRepository
      .createQueryBuilder('payment')
      .select('SUM(payment.amount)', 'totalRevenue')
      .addSelect('COUNT(*)', 'totalTransactions')
      .addSelect('AVG(payment.amount)', 'avgTransactionValue')
      .where('payment.status = :status', { status: PaymentStatus.SUCCESS })
      .andWhere('payment.createdAt BETWEEN :startDate AND :endDate', { startDate, endDate })
      .getRawOne();

    // 增长趋势
    const userGrowth = await this.getUserGrowth(startDate, endDate);
    const revenueGrowth = await this.getRevenueGrowth(startDate, endDate);

    // 热门产品
    const popularProducts = await this.getPopularProducts();

    return {
      overview: {
        totalUsers,
        activeUsers,
        verifiedUsers,
        totalCarpools,
        activeCarpools,
        totalParticipants,
        ...paymentStats,
      },
      trends: {
        userGrowth,
        revenueGrowth,
      },
      popularProducts,
    };
  }

  private async getUserGrowth(startDate: Date, endDate: Date) {
    const growth = await this.userRepository
      .createQueryBuilder('user')
      .select("DATE_TRUNC('day', user.createdAt)", 'date')
      .addSelect('COUNT(*)', 'count')
      .where('user.createdAt BETWEEN :startDate AND :endDate', { startDate, endDate })
      .groupBy("DATE_TRUNC('day', user.createdAt)")
      .orderBy('date', 'ASC')
      .getRawMany();

    return growth;
  }

  private async getRevenueGrowth(startDate: Date, endDate: Date) {
    const growth = await this.paymentRepository
      .createQueryBuilder('payment')
      .select("DATE_TRUNC('day', payment.createdAt)", 'date')
      .addSelect('SUM(payment.amount)', 'revenue')
      .addSelect('COUNT(*)', 'transactions')
      .where('payment.status = :status', { status: PaymentStatus.SUCCESS })
      .andWhere('payment.createdAt BETWEEN :startDate AND :endDate', { startDate, endDate })
      .groupBy("DATE_TRUNC('day', payment.createdAt)")
      .orderBy('date', 'ASC')
      .getRawMany();

    return growth;
  }

  private async getPopularProducts() {
    const products = await this.carpoolRepository
      .createQueryBuilder('carpool')
      .leftJoinAndSelect('carpool.product', 'product')
      .select('product.id', 'productId')
      .addSelect('product.name', 'productName')
      .addSelect('product.category', 'category')
      .addSelect('COUNT(DISTINCT carpool.id)', 'carpoolCount')
      .addSelect('SUM(carpool.occupiedSeats)', 'totalParticipants')
      .groupBy('product.id')
      .addGroupBy('product.name')
      .addGroupBy('product.category')
      .orderBy('"carpoolCount"', 'DESC')
      .limit(10)
      .getRawMany();

    return products;
  }

  async getFinancialReport(query: {
    startDate?: Date;
    endDate?: Date;
    groupBy?: 'day' | 'week' | 'month';
  }) {
    const {
      startDate = dayjs().startOf('month').toDate(),
      endDate = new Date(),
      groupBy = 'day',
    } = query;

    // 收入汇总
    const summary = await this.paymentRepository
      .createQueryBuilder('payment')
      .select('SUM(payment.amount)', 'totalRevenue')
      .addSelect('COUNT(*)', 'totalTransactions')
      .addSelect('COUNT(DISTINCT payment.userId)', 'uniqueUsers')
      .addSelect('AVG(payment.amount)', 'avgTransactionValue')
      .where('payment.status = :status', { status: PaymentStatus.SUCCESS })
      .andWhere('payment.createdAt BETWEEN :startDate AND :endDate', { startDate, endDate })
      .getRawOne();

    // 按时间分组的收入
    const revenueByPeriod = await this.paymentRepository
      .createQueryBuilder('payment')
      .select(`DATE_TRUNC('${groupBy}', payment.createdAt)`, 'period')
      .addSelect('SUM(payment.amount)', 'revenue')
      .addSelect('COUNT(*)', 'transactions')
      .addSelect('COUNT(DISTINCT payment.userId)', 'users')
      .where('payment.status = :status', { status: PaymentStatus.SUCCESS })
      .andWhere('payment.createdAt BETWEEN :startDate AND :endDate', { startDate, endDate })
      .groupBy(`DATE_TRUNC('${groupBy}', payment.createdAt)`)
      .orderBy('period', 'ASC')
      .getRawMany();

    // 按产品分类的收入
    const revenueByCategory = await this.paymentRepository
      .createQueryBuilder('payment')
      .leftJoinAndSelect('payment.carpool', 'carpool')
      .leftJoinAndSelect('carpool.product', 'product')
      .select('product.category', 'category')
      .addSelect('SUM(payment.amount)', 'revenue')
      .addSelect('COUNT(*)', 'transactions')
      .where('payment.status = :status', { status: PaymentStatus.SUCCESS })
      .andWhere('payment.createdAt BETWEEN :startDate AND :endDate', { startDate, endDate })
      .groupBy('product.category')
      .orderBy('revenue', 'DESC')
      .getRawMany();

    // 支付方式统计
    const paymentMethods = await this.paymentRepository
      .createQueryBuilder('payment')
      .select('payment.paymentMethod', 'method')
      .addSelect('COUNT(*)', 'count')
      .addSelect('SUM(payment.amount)', 'amount')
      .where('payment.status = :status', { status: PaymentStatus.SUCCESS })
      .andWhere('payment.createdAt BETWEEN :startDate AND :endDate', { startDate, endDate })
      .groupBy('payment.paymentMethod')
      .getRawMany();

    // 退款统计
    const refunds = await this.paymentRepository
      .createQueryBuilder('payment')
      .select('SUM(payment.refundAmount)', 'totalRefunded')
      .addSelect('COUNT(*)', 'refundCount')
      .where('payment.status = :status', { status: PaymentStatus.REFUNDED })
      .andWhere('payment.refundedAt BETWEEN :startDate AND :endDate', { startDate, endDate })
      .getRawOne();

    return {
      period: {
        startDate,
        endDate,
      },
      summary,
      revenueByPeriod,
      revenueByCategory,
      paymentMethods,
      refunds,
    };
  }

  async getSystemHealth() {
    // 检查数据库连接
    const dbHealth = await this.checkDatabaseHealth();
    
    // 检查Redis连接
    const redisHealth = await this.checkRedisHealth();

    // 获取系统指标
    const metrics = {
      uptime: process.uptime(),
      memory: process.memoryUsage(),
      activeConnections: await this.getActiveConnections(),
      queuedJobs: await this.getQueuedJobs(),
    };

    return {
      status: dbHealth && redisHealth ? 'healthy' : 'unhealthy',
      database: dbHealth,
      redis: redisHealth,
      metrics,
      timestamp: new Date(),
    };
  }

  private async checkDatabaseHealth() {
    try {
      await this.userRepository.query('SELECT 1');
      return true;
    } catch (error) {
      return false;
    }
  }

  private async checkRedisHealth() {
    // 这里应该检查Redis连接
    return true;
  }

  private async getActiveConnections() {
    // 获取活跃连接数
    return 0;
  }

  private async getQueuedJobs() {
    // 获取队列中的任务数
    return 0;
  }
}