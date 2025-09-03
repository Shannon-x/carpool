import Stripe from 'stripe';
import { AppDataSource } from '../config/database';
import { Payment, PaymentStatus, PaymentMethod } from '../entities/Payment';
import { Carpool } from '../entities/Carpool';
import { Participant, ParticipantStatus } from '../entities/Participant';
import { User } from '../entities/User';
import { AppError } from '../utils/AppError';
import { NotificationService } from './notification.service';
import { v4 as uuidv4 } from 'uuid';
import dayjs from 'dayjs';

export class PaymentService {
  private stripe: Stripe;
  private paymentRepository = AppDataSource.getRepository(Payment);
  private carpoolRepository = AppDataSource.getRepository(Carpool);
  private participantRepository = AppDataSource.getRepository(Participant);
  private userRepository = AppDataSource.getRepository(User);
  private notificationService = new NotificationService();

  constructor() {
    this.stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
      apiVersion: '2023-10-16',
    });
  }

  async createPaymentIntent(userId: string, data: {
    carpoolId: string;
    amount: number;
    currency?: string;
  }) {
    const carpool = await this.carpoolRepository.findOne({
      where: { id: data.carpoolId },
      relations: ['product'],
    });

    if (!carpool) {
      throw new AppError('Carpool not found', 404);
    }

    const participant = await this.participantRepository.findOne({
      where: {
        carpoolId: data.carpoolId,
        userId,
        status: ParticipantStatus.ACTIVE,
      },
    });

    if (!participant) {
      throw new AppError('You are not an active participant of this carpool', 403);
    }

    const user = await this.userRepository.findOne({
      where: { id: userId },
    });

    if (!user) {
      throw new AppError('User not found', 404);
    }

    // Create Stripe payment intent
    const paymentIntent = await this.stripe.paymentIntents.create({
      amount: Math.round(data.amount * 100), // Stripe uses cents
      currency: data.currency || 'cny',
      metadata: {
        userId,
        carpoolId: data.carpoolId,
        productName: carpool.product.name,
      },
      description: `Payment for ${carpool.title}`,
    });

    // Create payment record
    const payment = this.paymentRepository.create({
      id: uuidv4(),
      transactionId: paymentIntent.id,
      userId,
      carpoolId: data.carpoolId,
      amount: data.amount,
      currency: data.currency || 'CNY',
      paymentMethod: PaymentMethod.STRIPE,
      status: PaymentStatus.PENDING,
      externalPaymentId: paymentIntent.id,
      paymentDetails: {
        clientSecret: paymentIntent.client_secret,
      },
    });

    await this.paymentRepository.save(payment);

    return {
      paymentId: payment.id,
      clientSecret: paymentIntent.client_secret,
      amount: data.amount,
      currency: data.currency || 'CNY',
    };
  }

  async confirmPayment(paymentId: string, userId: string) {
    const payment = await this.paymentRepository.findOne({
      where: { id: paymentId, userId },
      relations: ['carpool', 'user'],
    });

    if (!payment) {
      throw new AppError('Payment not found', 404);
    }

    if (payment.status !== PaymentStatus.PENDING) {
      throw new AppError('Payment has already been processed', 400);
    }

    try {
      const paymentIntent = await this.stripe.paymentIntents.retrieve(
        payment.externalPaymentId!
      );

      if (paymentIntent.status === 'succeeded') {
        payment.status = PaymentStatus.SUCCESS;
        payment.paidAt = new Date();
        await this.paymentRepository.save(payment);

        // Update participant's payment information
        const participant = await this.participantRepository.findOne({
          where: {
            userId,
            carpoolId: payment.carpoolId,
          },
        });

        if (participant) {
          participant.lastPaymentDate = new Date();
          participant.nextPaymentDate = dayjs().add(1, 'month').toDate();
          participant.paymentCount += 1;
          await this.participantRepository.save(participant);
        }

        // Send payment success notification
        await this.notificationService.sendPaymentSuccess(
          payment.user,
          payment.carpool,
          payment.amount as number,
          participant?.nextPaymentDate || dayjs().add(1, 'month').toDate()
        );

        return payment;
      } else {
        payment.status = PaymentStatus.FAILED;
        payment.failureReason = 'Payment not completed';
        await this.paymentRepository.save(payment);
        throw new AppError('Payment failed', 400);
      }
    } catch (error: any) {
      payment.status = PaymentStatus.FAILED;
      payment.failureReason = error.message;
      await this.paymentRepository.save(payment);
      throw new AppError('Payment confirmation failed', 400);
    }
  }

  async handleWebhook(event: Stripe.Event) {
    switch (event.type) {
      case 'payment_intent.succeeded':
        await this.handlePaymentSuccess(event.data.object as Stripe.PaymentIntent);
        break;
      case 'payment_intent.payment_failed':
        await this.handlePaymentFailure(event.data.object as Stripe.PaymentIntent);
        break;
      default:
        console.log(`Unhandled event type: ${event.type}`);
    }
  }

  private async handlePaymentSuccess(paymentIntent: Stripe.PaymentIntent) {
    const payment = await this.paymentRepository.findOne({
      where: { externalPaymentId: paymentIntent.id },
      relations: ['user', 'carpool'],
    });

    if (payment && payment.status === PaymentStatus.PENDING) {
      payment.status = PaymentStatus.SUCCESS;
      payment.paidAt = new Date();
      await this.paymentRepository.save(payment);

      const participant = await this.participantRepository.findOne({
        where: {
          userId: payment.userId,
          carpoolId: payment.carpoolId,
        },
      });

      if (participant) {
        participant.lastPaymentDate = new Date();
        participant.nextPaymentDate = dayjs().add(1, 'month').toDate();
        participant.paymentCount += 1;
        await this.participantRepository.save(participant);
      }

      await this.notificationService.sendPaymentSuccess(
        payment.user,
        payment.carpool,
        payment.amount as number,
        participant?.nextPaymentDate || dayjs().add(1, 'month').toDate()
      );
    }
  }

  private async handlePaymentFailure(paymentIntent: Stripe.PaymentIntent) {
    const payment = await this.paymentRepository.findOne({
      where: { externalPaymentId: paymentIntent.id },
    });

    if (payment && payment.status === PaymentStatus.PENDING) {
      payment.status = PaymentStatus.FAILED;
      payment.failureReason = paymentIntent.last_payment_error?.message || 'Payment failed';
      await this.paymentRepository.save(payment);
    }
  }

  async getPayments(userId: string, query: any) {
    const {
      page = 1,
      limit = 20,
      carpoolId,
      status,
      startDate,
      endDate,
      sortBy = 'createdAt',
      sortOrder = 'DESC',
    } = query;

    const queryBuilder = this.paymentRepository
      .createQueryBuilder('payment')
      .leftJoinAndSelect('payment.carpool', 'carpool')
      .leftJoinAndSelect('carpool.product', 'product')
      .where('payment.userId = :userId', { userId });

    if (carpoolId) {
      queryBuilder.andWhere('payment.carpoolId = :carpoolId', { carpoolId });
    }

    if (status) {
      queryBuilder.andWhere('payment.status = :status', { status });
    }

    if (startDate) {
      queryBuilder.andWhere('payment.createdAt >= :startDate', { startDate });
    }

    if (endDate) {
      queryBuilder.andWhere('payment.createdAt <= :endDate', { endDate });
    }

    queryBuilder
      .orderBy(`payment.${sortBy}`, sortOrder)
      .skip((page - 1) * limit)
      .take(limit);

    const [payments, total] = await queryBuilder.getManyAndCount();

    return {
      payments,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async getPaymentStats(userId: string, period: 'month' | 'quarter' | 'year' = 'month') {
    let startDate: Date;
    let endDate: Date;
    
    if (period === 'quarter') {
      const currentQuarter = Math.floor(dayjs().month() / 3);
      startDate = dayjs().month(currentQuarter * 3).startOf('month').toDate();
      endDate = dayjs().month(currentQuarter * 3 + 2).endOf('month').toDate();
    } else {
      startDate = dayjs().startOf(period as 'month' | 'year').toDate();
      endDate = dayjs().endOf(period as 'month' | 'year').toDate();
    }

    const stats = await this.paymentRepository
      .createQueryBuilder('payment')
      .select('SUM(payment.amount)', 'totalAmount')
      .addSelect('COUNT(*)', 'totalCount')
      .addSelect('payment.status', 'status')
      .where('payment.userId = :userId', { userId })
      .andWhere('payment.createdAt BETWEEN :startDate AND :endDate', { startDate, endDate })
      .groupBy('payment.status')
      .getRawMany();

    const monthlySpending = await this.paymentRepository
      .createQueryBuilder('payment')
      .select("DATE_TRUNC('month', payment.createdAt)", 'month')
      .addSelect('SUM(payment.amount)', 'amount')
      .where('payment.userId = :userId', { userId })
      .andWhere('payment.status = :status', { status: PaymentStatus.SUCCESS })
      .andWhere('payment.createdAt >= :startDate', {
        startDate: dayjs().subtract(6, 'month').startOf('month').toDate(),
      })
      .groupBy("DATE_TRUNC('month', payment.createdAt)")
      .orderBy('month', 'ASC')
      .getRawMany();

    return {
      currentPeriod: {
        period,
        startDate,
        endDate,
        stats,
      },
      monthlyTrend: monthlySpending,
    };
  }

  async refundPayment(paymentId: string, userId: string, data?: { reason?: string; amount?: number }) {
    const payment = await this.paymentRepository.findOne({
      where: { id: paymentId },
      relations: ['user'],
    });

    if (!payment) {
      throw new AppError('Payment not found', 404);
    }

    if (payment.status !== PaymentStatus.SUCCESS) {
      throw new AppError('Only successful payments can be refunded', 400);
    }

    if (payment.refundedAt) {
      throw new AppError('Payment has already been refunded', 400);
    }

    const refundAmount = data?.amount || (payment.amount as number);
    
    if (refundAmount > (payment.amount as number)) {
      throw new AppError('Refund amount cannot exceed original payment amount', 400);
    }

    try {
      const refund = await this.stripe.refunds.create({
        payment_intent: payment.externalPaymentId!,
        amount: Math.round(refundAmount * 100),
        reason: 'requested_by_customer',
        metadata: {
          reason: data?.reason || 'Customer requested refund',
        },
      });

      payment.status = PaymentStatus.REFUNDED;
      payment.refundedAt = new Date();
      payment.refundAmount = refundAmount;
      payment.paymentDetails = {
        ...payment.paymentDetails,
        refundId: refund.id,
        refundReason: data?.reason,
      };

      await this.paymentRepository.save(payment);

      return payment;
    } catch (error: any) {
      throw new AppError(`Refund failed: ${error.message}`, 400);
    }
  }
}