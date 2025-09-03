import { Job } from 'bull';
import { AppDataSource } from '../config/database';
import { Participant, ParticipantStatus } from '../entities/Participant';
import { NotificationService } from '../services/notification.service';
import { logger } from '../utils/logger';
import { scheduledQueue, setupQueueListeners } from '../config/queue';
import dayjs from 'dayjs';

// 设置队列监听器
setupQueueListeners(scheduledQueue, 'scheduled');

export const setupExpiryCheckJob = () => {
  const cronExpression = process.env.CHECK_EXPIRY_CRON || '0 9 * * *';
  
  // 添加定时任务
  scheduledQueue.add('check-expiry', {}, {
    repeat: { cron: cronExpression },
    removeOnComplete: true,
    removeOnFail: false,
  });

  // 处理到期检查
  scheduledQueue.process('check-expiry', async (job: Job) => {
    logger.info('Running expiry check job');
    
    try {
      const participantRepository = AppDataSource.getRepository(Participant);
      const notificationService = new NotificationService();
      
      const reminderDays = (process.env.REMINDER_DAYS_BEFORE_EXPIRY || '7,3,1')
        .split(',')
        .map(d => parseInt(d));

      let totalNotifications = 0;

      for (const days of reminderDays) {
        const targetDate = dayjs().add(days, 'day').startOf('day').toDate();
        const endDate = dayjs().add(days, 'day').endOf('day').toDate();
        
        const expiringParticipants = await participantRepository
          .createQueryBuilder('participant')
          .leftJoinAndSelect('participant.user', 'user')
          .leftJoinAndSelect('participant.carpool', 'carpool')
          .where('participant.status = :status', { status: 'active' })
          .andWhere('participant.expiryDate >= :startDate', { startDate: targetDate })
          .andWhere('participant.expiryDate <= :endDate', { endDate })
          .getMany();

        for (const participant of expiringParticipants) {
          await notificationService.sendExpiryReminder(
            participant.user,
            participant.carpool,
            days
          );
          totalNotifications++;
        }

        logger.info(`Sent ${expiringParticipants.length} expiry reminders for ${days} days`);
        
        // 更新进度
        job.progress(Math.round((reminderDays.indexOf(days) + 1) / reminderDays.length * 100));
      }

      return { 
        status: 'completed', 
        totalNotifications,
        timestamp: new Date() 
      };
    } catch (error) {
      logger.error('Expiry check job failed:', error);
      throw error;
    }
  });

  // 处理单个参与者的到期检查
  scheduledQueue.process('check-participant-expiry', async (job: Job) => {
    const { participantId } = job.data;
    
    try {
      const participantRepository = AppDataSource.getRepository(Participant);
      const notificationService = new NotificationService();
      
      const participant = await participantRepository.findOne({
        where: { id: participantId, status: ParticipantStatus.ACTIVE },
        relations: ['user', 'carpool'],
      });

      if (!participant) {
        return { status: 'skipped', reason: 'Participant not found or inactive' };
      }

      const daysUntilExpiry = dayjs(participant.expiryDate).diff(dayjs(), 'day');
      
      if (daysUntilExpiry <= 7 && daysUntilExpiry > 0) {
        await notificationService.sendExpiryReminder(
          participant.user,
          participant.carpool,
          daysUntilExpiry
        );
        
        return { status: 'notified', daysUntilExpiry };
      }

      return { status: 'not_due', daysUntilExpiry };
    } catch (error) {
      logger.error(`Failed to check expiry for participant ${participantId}:`, error);
      throw error;
    }
  });

  logger.info('Expiry check job scheduled');
};

// 手动触发到期检查
export const triggerExpiryCheck = async () => {
  return scheduledQueue.add('check-expiry', {}, {
    removeOnComplete: true,
    removeOnFail: false,
  });
};

// 检查单个参与者
export const checkParticipantExpiry = async (participantId: string) => {
  return scheduledQueue.add('check-participant-expiry', { participantId }, {
    removeOnComplete: true,
    removeOnFail: false,
  });
};