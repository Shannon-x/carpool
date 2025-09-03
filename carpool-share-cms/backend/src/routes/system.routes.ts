import { Request, Response } from 'express';
import { AppDataSource } from '../config/database';
import { emailService } from '../services/email.service';
import { telegramService } from '../services/telegram.service';
import { settingsService } from '../services/settings.service';
import { authenticate, authorize } from '../middlewares/auth';
import { Router } from 'express';
import * as os from 'os';
import * as process from 'process';

const router = Router();

// System info - no auth required
router.get('/info', async (req: Request, res: Response) => {
  res.json({
    success: true,
    data: {
      platform: os.platform(),
      arch: os.arch(),
      nodeVersion: process.version,
      uptime: process.uptime(),
      memoryUsage: process.memoryUsage(),
      loadAverage: os.loadavg(),
    },
  });
});

// System health - no auth required  
router.get('/health', async (req: Request, res: Response) => {
  const databaseHealthy = AppDataSource.isInitialized;
  
  res.json({
    success: true,
    data: {
      status: databaseHealthy ? 'healthy' : 'unhealthy',
      timestamp: new Date().toISOString(),
      services: {
        database: databaseHealthy ? 'ok' : 'error',
        redis: 'ok', // Assuming Redis is always ok for now
        email: 'ok',
      },
    },
  });
});

// System configuration entity
interface SystemConfig {
  key: string;
  value: string;
  description?: string;
}

// Get all configurations
router.get('/configs', authenticate, authorize('admin'), async (req: Request, res: Response) => {
  try {
    // Get configuration from database using settings service
    const emailSettings = await settingsService.getEmailSettings();
    const notificationSettings = await settingsService.getNotificationSettings();
    
    const configs = {
      smtp: {
        host: emailSettings.smtpHost,
        port: emailSettings.smtpPort.toString(),
        secure: emailSettings.smtpSecure,
        user: emailSettings.smtpUser,
        password: emailSettings.smtpPassword ? '********' : '', // Hide password
      },
      telegram: {
        botToken: notificationSettings.telegramBotToken ? '********' : '', // Hide token
        webhookUrl: notificationSettings.telegramWebhookUrl || '',
      },
      stripe: {
        secretKey: process.env.STRIPE_SECRET_KEY ? '********' : '',
        webhookSecret: process.env.STRIPE_WEBHOOK_SECRET ? '********' : '',
      },
    };

    res.json({ success: true, data: configs });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to get configs' });
  }
});

// Test SMTP configuration
router.post('/test-smtp', authenticate, authorize('admin'), async (req: Request, res: Response) => {
  try {
    const { host, port, secure, user, password, testEmail } = req.body;

    if (!host || !port || !user || !password || !testEmail) {
      return res.status(400).json({ 
        success: false, 
        message: 'Missing required fields' 
      });
    }

    // 临时更新 SMTP 配置
    const originalConfig = {
      host: process.env.SMTP_HOST,
      port: process.env.SMTP_PORT,
      secure: process.env.SMTP_SECURE,
      user: process.env.SMTP_USER,
      password: process.env.SMTP_PASSWORD,
    };

    // 设置测试配置
    process.env.SMTP_HOST = host;
    process.env.SMTP_PORT = port;
    process.env.SMTP_SECURE = secure.toString();
    process.env.SMTP_USER = user;
    process.env.SMTP_PASSWORD = password;

    try {
      // 发送测试邮件
      await emailService.sendEmail({
        to: testEmail,
        subject: 'SMTP 配置测试',
        html: `
          <h2>SMTP 配置测试成功！</h2>
          <p>恭喜！您的 SMTP 配置已正确设置。</p>
          <p>配置详情：</p>
          <ul>
            <li>SMTP 服务器: ${host}</li>
            <li>端口: ${port}</li>
            <li>安全连接: ${secure ? '是' : '否'}</li>
            <li>用户名: ${user}</li>
          </ul>
          <p>时间: ${new Date().toLocaleString()}</p>
        `,
      });

      res.json({ 
        success: true, 
        message: 'Test email sent successfully' 
      });
    } catch (error) {
      throw error;
    } finally {
      // 恢复原配置
      process.env.SMTP_HOST = originalConfig.host;
      process.env.SMTP_PORT = originalConfig.port;
      process.env.SMTP_SECURE = originalConfig.secure;
      process.env.SMTP_USER = originalConfig.user;
      process.env.SMTP_PASSWORD = originalConfig.password;
    }
  } catch (error: any) {
    console.error('SMTP test error:', error);
    res.status(500).json({ 
      success: false, 
      message: `SMTP test failed: ${error.message}` 
    });
  }
});

// 测试 Telegram Bot
router.post('/test-telegram', authenticate, authorize('admin'), async (req: Request, res: Response) => {
  try {
    const { botToken, chatId } = req.body;

    if (!botToken || !chatId) {
      return res.status(400).json({ 
        success: false, 
        message: 'Missing bot token or chat ID' 
      });
    }

    // 临时更新 Telegram 配置
    const originalToken = process.env.TELEGRAM_BOT_TOKEN;
    process.env.TELEGRAM_BOT_TOKEN = botToken;

    try {
      // 发送测试消息
      await telegramService.sendMessage(chatId, 
        '🎉 *Telegram Bot 配置测试成功！*\n\n' +
        '您的 Telegram Bot 已正确配置。\n\n' +
        `⏰ 时间: ${new Date().toLocaleString()}\n` +
        '✅ 状态: 正常工作',
        { parse_mode: 'Markdown' }
      );

      res.json({ 
        success: true, 
        message: 'Test message sent successfully' 
      });
    } catch (error) {
      throw error;
    } finally {
      // 恢复原配置
      process.env.TELEGRAM_BOT_TOKEN = originalToken;
    }
  } catch (error: any) {
    console.error('Telegram test error:', error);
    res.status(500).json({ 
      success: false, 
      message: `Telegram test failed: ${error.message}` 
    });
  }
});

// Save configuration to database
router.post('/save-config', authenticate, authorize('admin'), async (req: Request, res: Response) => {
  try {
    const { type, config } = req.body;
    
    switch(type) {
      case 'email':
        await settingsService.updateEmailSettings(config);
        break;
      case 'notification':
        await settingsService.updateNotificationSettings(config);
        break;
      case 'security':
        await settingsService.updateSecuritySettings(config);
        break;
      case 'database':
        await settingsService.updateDatabaseSettings(config);
        break;
      case 'site':
        await settingsService.updateSiteSettings(config);
        break;
      default:
        // Save as general settings
        for (const [key, value] of Object.entries(config)) {
          await settingsService.updateGeneralSetting(key, value);
        }
    }
    
    res.json({ 
      success: true, 
      message: `${type} configuration saved successfully`
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: 'Failed to save configuration' 
    });
  }
});

export default router;