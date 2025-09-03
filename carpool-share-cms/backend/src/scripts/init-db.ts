import 'reflect-metadata';
import { AppDataSource } from '../config/database';
import { createDefaultAdmin } from '../utils/init-admin';
import { logger } from '../utils/logger';

async function initDatabase() {
  try {
    // Initialize database connection
    await AppDataSource.initialize();
    logger.info('Database connection established');
    
    // Run migrations (if any)
    if (AppDataSource.migrations.length > 0) {
      await AppDataSource.runMigrations();
      logger.info('Database migrations completed');
    }
    
    // Create default admin
    await createDefaultAdmin();
    
    logger.info('Database initialization completed successfully');
    process.exit(0);
  } catch (error) {
    logger.error('Database initialization failed:', error);
    process.exit(1);
  }
}

initDatabase();