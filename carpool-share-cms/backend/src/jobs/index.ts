import { setupExpiryCheckJob } from './expiryCheck.job';
import { setupNotificationJob } from './notification.job';
import { logger } from '../utils/logger';

export const setupQueues = () => {
  try {
    setupExpiryCheckJob();
    setupNotificationJob();
    
    logger.info('Background jobs initialized successfully');
  } catch (error) {
    logger.error('Failed to initialize background jobs:', error);
  }
};