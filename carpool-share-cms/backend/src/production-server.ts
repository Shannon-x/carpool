import 'reflect-metadata';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import dotenv from 'dotenv';
import morgan from 'morgan';
import path from 'path';
import fs from 'fs';
import { AppDataSource } from './config/database';
import { setupRoutes } from './routes';
import { errorHandler } from './middlewares/error';
import { logger } from './utils/logger';
import { setupResponseMethods, responseInterceptor } from './middlewares/response';
import { requestIdMiddleware } from './middlewares/requestId';
import swaggerUi from 'swagger-ui-express';
import { swaggerSpec } from './config/swagger';

// Load environment variables first
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Feature flags from environment variables
const FEATURES = {
  ENABLE_DATABASE: process.env.ENABLE_DATABASE !== 'false',
  ENABLE_REDIS: process.env.ENABLE_REDIS === 'true',
  ENABLE_QUEUES: process.env.ENABLE_QUEUES === 'true',
  ENABLE_MONITORING: process.env.ENABLE_MONITORING === 'true',
  ENABLE_MIGRATIONS: process.env.ENABLE_MIGRATIONS !== 'false',
  ENABLE_SETTINGS: process.env.ENABLE_SETTINGS === 'true',
  ENABLE_DEFAULT_ADMIN: process.env.ENABLE_DEFAULT_ADMIN !== 'false',
  ENABLE_REQUEST_LOGGING: process.env.ENABLE_REQUEST_LOGGING !== 'false'
};

// Trust proxy configuration
const trustProxyValue = process.env.TRUST_PROXY || '2';
app.set('trust proxy', trustProxyValue === 'true' ? true : parseInt(trustProxyValue));

// Create necessary directories
const createDirectories = () => {
  const dirs = ['uploads', 'temp', 'logs'];
  dirs.forEach(dir => {
    const dirPath = path.join(process.cwd(), dir);
    if (!fs.existsSync(dirPath)) {
      fs.mkdirSync(dirPath, { recursive: true });
      logger.info(`Created directory: ${dirPath}`);
    }
  });
};

// Setup response methods
setupResponseMethods();

// Middleware
app.use(helmet({
  crossOriginResourcePolicy: { policy: "cross-origin" }
}));

app.use(cors({
  origin: process.env.FRONTEND_URL || 'https://cms.yun7.de',
  credentials: true,
}));

app.use(compression());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Request ID middleware - 必须在日志记录之前
app.use(requestIdMiddleware);

// Response interceptor
app.use(responseInterceptor);

// Request logging
if (FEATURES.ENABLE_REQUEST_LOGGING) {
  if (process.env.NODE_ENV === 'production') {
    app.use(morgan('combined', { stream: { write: message => logger.info(message.trim()) } }));
  } else {
    app.use(morgan('dev'));
  }
}

// Static files
app.use('/uploads', express.static(path.join(process.cwd(), 'uploads')));

// API Documentation
if (process.env.NODE_ENV !== 'production' || process.env.ENABLE_SWAGGER === 'true') {
  app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
    customCss: '.swagger-ui .topbar { display: none }',
    customSiteTitle: 'Carpool Share CMS API',
    customfavIcon: '/favicon.ico',
  }));
  logger.info('Swagger documentation available at /api-docs');
}

// Health check endpoint
app.get('/health', async (req, res) => {
  const health: any = {
    status: 'ok',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV,
    features: FEATURES
  };

  if (FEATURES.ENABLE_DATABASE) {
    health.database = AppDataSource.isInitialized ? 'connected' : 'disconnected';
  }

  if (FEATURES.ENABLE_REDIS) {
    try {
      const { redis } = await import('./config/redis');
      health.redis = redis.status === 'ready' ? 'connected' : 'disconnected';
    } catch {
      health.redis = 'disabled';
    }
  }

  res.json(health);
});

// Queue monitoring dashboard
if (FEATURES.ENABLE_QUEUES && FEATURES.ENABLE_MONITORING) {
  import('./config/bull-board').then(({ bullBoardMiddleware }) => {
    app.use('/admin/queues', bullBoardMiddleware);
    logger.info('Bull Board monitoring enabled at /admin/queues');
  }).catch(err => {
    logger.warn('Failed to load Bull Board:', err);
  });
}

// API routes
setupRoutes(app);

// 404 handler
app.use((req, res) => {
  logger.warn(`404 Not Found: ${req.method} ${req.url}`);
  res.status(404).json({
    success: false,
    error: 'Route not found',
    path: req.url,
    method: req.method
  });
});

// Error handling
app.use(errorHandler);

// Start server
async function startServer() {
  try {
    // Create necessary directories
    createDirectories();
    
    // Initialize database if enabled
    if (FEATURES.ENABLE_DATABASE) {
      logger.info('Connecting to database...');
      await AppDataSource.initialize();
      logger.info('Database connected successfully');
      
      // Run migrations if enabled
      if (FEATURES.ENABLE_MIGRATIONS) {
        logger.info('Running database migrations...');
        await AppDataSource.runMigrations();
        logger.info('Database migrations completed');
      }
      
      // Initialize settings if enabled
      if (FEATURES.ENABLE_SETTINGS) {
        try {
          const { settingsService } = await import('./services/settings.service');
          logger.info('Initializing settings...');
          await settingsService.initializeSettings();
          logger.info('Settings initialized successfully');
        } catch (error) {
          logger.warn('Failed to initialize settings:', error);
        }
      }
      
      // Create default admin if enabled
      if (FEATURES.ENABLE_DEFAULT_ADMIN) {
        try {
          const { createDefaultAdmin } = await import('./utils/init-admin');
          await createDefaultAdmin();
        } catch (error) {
          logger.warn('Failed to create default admin:', error);
        }
      }
    }
    
    // Initialize Redis if enabled
    if (FEATURES.ENABLE_REDIS) {
      try {
        const { redis } = await import('./config/redis');
        await redis.ping();
        logger.info('Redis connected successfully');
      } catch (error) {
        logger.error('Failed to connect to Redis:', error);
        if (process.env.REDIS_REQUIRED === 'true') {
          throw error;
        }
      }
    }
    
    // Setup background jobs if enabled
    if (FEATURES.ENABLE_QUEUES) {
      try {
        const { setupQueues } = await import('./jobs');
        setupQueues();
        logger.info('Background job queues initialized');
      } catch (error) {
        logger.warn('Failed to setup queues:', error);
      }
    }
    
    // Start Express server
    const server = app.listen(PORT, () => {
      logger.info(`✅ Server is running on port ${PORT}`);
      logger.info(`🌐 Frontend URL: ${process.env.FRONTEND_URL || 'Not configured'}`);
      logger.info(`📊 Environment: ${process.env.NODE_ENV || 'development'}`);
      
      if (process.env.NODE_ENV !== 'production' || process.env.ENABLE_SWAGGER === 'true') {
        logger.info(`📖 API Documentation: http://localhost:${PORT}/api-docs`);
      }
      if (FEATURES.ENABLE_DATABASE) {
        logger.info(`🔗 Database: Connected to ${process.env.DB_HOST}:${process.env.DB_PORT}/${process.env.DB_DATABASE}`);
      }
      
      if (FEATURES.ENABLE_REDIS) {
        logger.info(`🔗 Redis: Connected to ${process.env.REDIS_HOST}:${process.env.REDIS_PORT}`);
      }
      
      logger.info('🚀 Enabled features:', Object.entries(FEATURES).filter(([_, v]) => v).map(([k]) => k).join(', '));
      
      // Console output for container logs
      console.log(`✅ Server is running on port ${PORT}`);
    });
    
    // Graceful shutdown
    const gracefulShutdown = async (signal: string) => {
      logger.info(`${signal} received, shutting down gracefully...`);
      
      // Stop accepting new connections
      server.close(() => {
        logger.info('HTTP server closed');
      });
      
      // Close database connection
      if (FEATURES.ENABLE_DATABASE && AppDataSource.isInitialized) {
        await AppDataSource.destroy();
        logger.info('Database connection closed');
      }
      
      // Close Redis connection
      if (FEATURES.ENABLE_REDIS) {
        try {
          const { redis } = await import('./config/redis');
          await redis.quit();
          logger.info('Redis connection closed');
        } catch (error) {
          logger.error('Error closing Redis:', error);
        }
      }
      
      // Give some time for cleanup
      setTimeout(() => {
        logger.info('Forcing shutdown after timeout');
        process.exit(0);
      }, 10000); // 10 second timeout
    };
    
    process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
    process.on('SIGINT', () => gracefulShutdown('SIGINT'));
    
  } catch (error) {
    logger.error('Failed to start server:', error);
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

// Start the server
startServer();