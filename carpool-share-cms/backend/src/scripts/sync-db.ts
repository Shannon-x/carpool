import 'reflect-metadata';
import { AppDataSource } from '../config/database';
import { logger } from '../utils/logger';

async function syncDatabase() {
  try {
    logger.info('Synchronizing database schema...');
    
    // Initialize database connection
    await AppDataSource.initialize();
    logger.info('Database connection established');
    
    // Synchronize database schema
    await AppDataSource.synchronize();
    logger.info('Database schema synchronized successfully');
    
    // Close connection
    await AppDataSource.destroy();
    logger.info('Database connection closed');
    
    process.exit(0);
  } catch (error) {
    logger.error('Failed to synchronize database:', error);
    process.exit(1);
  }
}

syncDatabase();