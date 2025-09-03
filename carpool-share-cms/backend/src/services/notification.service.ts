import { AppDataSource } from '../config/database';
import { Notification, NotificationType, NotificationChannel, NotificationStatus } from '../entities/Notification';
import { User } from '../entities/User';
import { Carpool } from '../entities/Carpool';
import { EmailService } from './email.service';
import { TelegramService } from './telegram.service';
import { queueNotification } from '../jobs/notification.job';
import { v4 as uuidv4 } from 'uuid';
import { logger } from '../utils/logger';

export class NotificationService {
  private notificationRepository = AppDataSource.getRepository(Notification);
  private emailService = new EmailService();
  private telegramService = new TelegramService();

  async createNotification(
    user: User,
    type: NotificationType,
    title: string,
    content: string,
    metadata?: any
  ) {
    const notifications: Notification[] = [];

    if (user.emailNotifications) {
      const emailNotification = this.notificationRepository.create({
        id: uuidv4(),
        user,
        type,
        channel: NotificationChannel.EMAIL,
        title,
        content,
        metadata,
      });
      notifications.push(emailNotification);
    }

    if (user.telegramNotifications && user.telegramId) {
      const telegramNotification = this.notificationRepository.create({
        id: uuidv4(),
        user,
        type,
        channel: NotificationChannel.TELEGRAM,
        title,
        content,
        metadata,
      });
      notifications.push(telegramNotification);
    }

    const inAppNotification = this.notificationRepository.create({
      id: uuidv4(),
      user,
      type,
      channel: NotificationChannel.IN_APP,
      title,
      content,
      metadata,
    });
    notifications.push(inAppNotification);

    await this.notificationRepository.save(notifications);

    for (const notification of notifications) {
      if (notification.channel !== NotificationChannel.IN_APP) {
        await queueNotification(notification.id);
      }
    }

    return notifications;
  }

  async sendExpiryReminder(user: User, carpool: Carpool, daysLeft: number) {
    const title = `付款提醒 - ${carpool.title}`;
    const content = `您参与的拼车「${carpool.title}」将在 ${daysLeft} 天后到期，请及时续费。续费金额：¥${carpool.pricePerSeat}`;

    await this.createNotification(
      user,
      NotificationType.PAYMENT_REMINDER,
      title,
      content,
      { carpoolId: carpool.id, daysLeft }
    );

    if (user.emailNotifications) {
      try {
        await this.emailService.sendPaymentReminderEmail(
          user.email,
          user.name,
          carpool.title,
          daysLeft,
          Number(carpool.pricePerSeat)
        );
      } catch (error) {
        logger.error('Failed to send payment reminder email:', error);
      }
    }
  }

  async sendPaymentSuccess(user: User, carpool: Carpool, amount: number, nextPaymentDate: Date) {
    const title = `付款成功 - ${carpool.title}`;
    const content = `您已成功支付拼车「${carpool.title}」的费用 ¥${amount}。下次付款日期：${nextPaymentDate.toLocaleDateString('zh-CN')}`;

    await this.createNotification(
      user,
      NotificationType.PAYMENT_SUCCESS,
      title,
      content,
      { carpoolId: carpool.id, amount, nextPaymentDate }
    );

    if (user.emailNotifications) {
      try {
        await this.emailService.sendPaymentSuccessEmail(
          user.email,
          user.name,
          carpool.title,
          amount,
          nextPaymentDate
        );
      } catch (error) {
        logger.error('Failed to send payment success email:', error);
      }
    }
  }

  async sendCarpoolJoin(user: User, carpool: Carpool) {
    const title = `成功加入拼车 - ${carpool.title}`;
    const content = `您已成功加入拼车「${carpool.title}」，每期费用：¥${carpool.pricePerSeat}`;

    await this.createNotification(
      user,
      NotificationType.CARPOOL_JOIN,
      title,
      content,
      { carpoolId: carpool.id }
    );

    if (user.emailNotifications) {
      try {
        await this.emailService.sendCarpoolJoinEmail(
          user.email,
          user.name,
          carpool.title,
          Number(carpool.pricePerSeat)
        );
      } catch (error) {
        logger.error('Failed to send carpool join email:', error);
      }
    }
  }

  async markAsRead(userId: string, notificationIds: string[]) {
    await this.notificationRepository
      .createQueryBuilder()
      .update(Notification)
      .set({ status: NotificationStatus.READ, readAt: new Date() })
      .where('userId = :userId', { userId })
      .andWhere('id IN (:...ids)', { ids: notificationIds })
      .andWhere('channel = :channel', { channel: NotificationChannel.IN_APP })
      .execute();
  }

  async getUserNotifications(userId: string, limit = 20, offset = 0) {
    return this.notificationRepository.find({
      where: { userId, channel: NotificationChannel.IN_APP },
      order: { createdAt: 'DESC' },
      take: limit,
      skip: offset,
    });
  }

  async getUnreadCount(userId: string) {
    return this.notificationRepository.count({
      where: {
        userId,
        channel: NotificationChannel.IN_APP,
        status: NotificationStatus.PENDING,
      },
    });
  }
}