import { Job } from 'bull';
import { AppDataSource } from '../config/database';
import { Notification, NotificationStatus } from '../entities/Notification';
import { EmailService } from '../services/email.service';
import { TelegramService } from '../services/telegram.service';
import { logger } from '../utils/logger';
import { notificationQueue, setupQueueListeners } from '../config/queue';

// 设置队列监听器
setupQueueListeners(notificationQueue, 'notification');

// 处理通知发送
notificationQueue.process('send-notification', async (job: Job) => {
  const { notificationId } = job.data;
  
  try {
    const notificationRepository = AppDataSource.getRepository(Notification);
    const notification = await notificationRepository.findOne({
      where: { id: notificationId },
      relations: ['user'],
    });

    if (!notification || notification.status !== 'pending') {
      return { status: 'skipped', reason: 'Notification not found or already processed' };
    }

    // 更新进度
    job.progress(20);

    const emailService = new EmailService();
    const telegramService = new TelegramService();

    switch (notification.channel) {
      case 'email':
        await emailService.sendEmail({
          to: notification.user.email,
          subject: notification.title,
          html: notification.content
        });
        job.progress(80);
        break;
        
      case 'telegram':
        if (notification.user.telegramId) {
          await telegramService.sendMessage(
            notification.user.telegramId,
            notification.content
          );
        }
        job.progress(80);
        break;
    }

    notification.status = NotificationStatus.SENT;
    notification.sentAt = new Date();
    await notificationRepository.save(notification);
    
    job.progress(100);

    logger.info(`Notification ${notificationId} sent successfully`);
    return { status: 'sent', notificationId };
  } catch (error: any) {
    logger.error(`Failed to send notification ${notificationId}:`, error);
    
    const notificationRepository = AppDataSource.getRepository(Notification);
    await notificationRepository.update(notificationId, {
      status: NotificationStatus.FAILED,
      failureReason: error.message,
    });
    
    throw error;
  }
});

// 批量发送通知
notificationQueue.process('batch-notifications', async (job: Job) => {
  const { notificationIds } = job.data;
  const results = [];
  
  for (let i = 0; i < notificationIds.length; i++) {
    try {
      await notificationQueue.add('send-notification', { notificationId: notificationIds[i] });
      results.push({ id: notificationIds[i], status: 'queued' });
      
      // 更新进度
      job.progress(Math.round((i + 1) / notificationIds.length * 100));
    } catch (error) {
      results.push({ id: notificationIds[i], status: 'failed', error: error.message });
    }
  }
  
  return { results };
});

// 导出队列添加函数
export const queueNotification = async (notificationId: string, options?: any) => {
  return notificationQueue.add('send-notification', { notificationId }, {
    delay: options?.delay,
    priority: options?.priority || 0,
    attempts: options?.attempts || 3,
  });
};

export const queueBatchNotifications = async (notificationIds: string[], options?: any) => {
  return notificationQueue.add('batch-notifications', { notificationIds }, {
    priority: options?.priority || 1,
    attempts: options?.attempts || 1,
  });
};

export const setupNotificationJob = () => {
  logger.info('Notification job queue initialized');
};
