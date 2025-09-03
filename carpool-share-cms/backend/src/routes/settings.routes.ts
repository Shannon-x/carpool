import { Request, Response } from 'express';
import { authenticate, authorize } from '../middlewares/auth';
import { Router } from 'express';
import { settingsService } from '../services/settings.service';
import { emailService } from '../services/email.service';
import multer from 'multer';
import path from 'path';

const router = Router();

// Public settings (no auth required)
router.get('/public', async (req: Request, res: Response) => {
  try {
    const settings = await settingsService.getPublicSettings();
    res.json({ success: true, data: settings });
  } catch (error: any) {
    console.error('Error getting public settings:', error);
    res.status(500).json({ success: false, error: 'Failed to get public settings' });
  }
});

// Get all settings (requires auth)
router.get('/', authenticate, authorize('admin'), async (req: Request, res: Response) => {
  try {
    const settings = await settingsService.getAllSettings();
    res.json({ success: true, data: settings });
  } catch (error: any) {
    console.error('Error getting settings:', error);
    res.status(500).json({ success: false, error: 'Failed to get settings' });
  }
});

// Update settings (requires auth)
router.put('/', authenticate, authorize('admin'), async (req: Request, res: Response) => {
  try {
    await settingsService.updateSettings(req.body);
    res.json({ 
      success: true, 
      message: 'Settings updated successfully' 
    });
  } catch (error: any) {
    console.error('Error updating settings:', error);
    res.status(500).json({ success: false, error: 'Failed to update settings' });
  }
});

// 配置文件上传
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'temp/');
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ 
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif|ico/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    if (mimetype && extname) {
      cb(null, true);
    } else {
      cb(new Error('只允许上传图片文件'));
    }
  }
});

// 邮件设置
router.get('/email', authenticate, authorize('admin'), async (req: Request, res: Response) => {
  try {
    const settings = await settingsService.getEmailSettings();
    res.json({ success: true, data: settings });
  } catch (error: any) {
    console.error('Error getting email settings:', error);
    res.status(500).json({ success: false, message: 'Failed to get email settings' });
  }
});

router.put('/email', authenticate, authorize('admin'), async (req: Request, res: Response) => {
  try {
    await settingsService.updateEmailSettings(req.body);
    res.json({ 
      success: true, 
      message: 'Email settings saved successfully' 
    });
  } catch (error: any) {
    console.error('Error updating email settings:', error);
    res.status(500).json({ success: false, message: 'Failed to save email settings' });
  }
});

router.post('/email/test', authenticate, authorize('admin'), async (req: Request, res: Response) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ success: false, message: 'Email address is required' });
    }

    // 获取当前邮件配置
    const emailSettings = await settingsService.getEmailSettings();
    
    // 临时设置环境变量以使用最新配置
    const originalEnv = {
      SMTP_HOST: process.env.SMTP_HOST,
      SMTP_PORT: process.env.SMTP_PORT,
      SMTP_USER: process.env.SMTP_USER,
      SMTP_PASSWORD: process.env.SMTP_PASSWORD,
      SMTP_SECURE: process.env.SMTP_SECURE,
      SMTP_FROM: process.env.SMTP_FROM,
      SMTP_FROM_NAME: process.env.SMTP_FROM_NAME,
    };

    try {
      // 应用新配置
      process.env.SMTP_HOST = emailSettings.smtpHost;
      process.env.SMTP_PORT = String(emailSettings.smtpPort);
      process.env.SMTP_USER = emailSettings.smtpUser;
      process.env.SMTP_SECURE = String(emailSettings.smtpSecure);
      process.env.SMTP_FROM = emailSettings.emailFrom;
      process.env.SMTP_FROM_NAME = emailSettings.emailFromName;

      await emailService.sendEmail({
        to: email,
        subject: '邮件配置测试',
        html: `
          <h2>邮件配置测试成功！</h2>
          <p>恭喜！您的邮件服务已正确配置。</p>
          <p>配置详情：</p>
          <ul>
            <li>SMTP服务器: ${emailSettings.smtpHost}</li>
            <li>端口: ${emailSettings.smtpPort}</li>
            <li>安全连接: ${emailSettings.smtpSecure ? '是' : '否'}</li>
            <li>发件人: ${emailSettings.emailFrom}</li>
          </ul>
          <p>时间: ${new Date().toLocaleString()}</p>
        `,
      });

      res.json({ success: true, message: 'Test email sent successfully' });
    } finally {
      // 恢复原始配置
      Object.assign(process.env, originalEnv);
    }
  } catch (error: any) {
    console.error('Error sending test email:', error);
    res.status(500).json({ success: false, message: `Failed to send test email: ${error.message}` });
  }
});

// 通知设置
router.get('/notification', authenticate, authorize('admin'), async (req: Request, res: Response) => {
  try {
    const settings = await settingsService.getNotificationSettings();
    res.json({ success: true, data: settings });
  } catch (error: any) {
    console.error('Error getting notification settings:', error);
    res.status(500).json({ success: false, message: 'Failed to get notification settings' });
  }
});

router.put('/notification', authenticate, authorize('admin'), async (req: Request, res: Response) => {
  try {
    await settingsService.updateNotificationSettings(req.body);
    res.json({ 
      success: true, 
      message: 'Notification settings saved successfully' 
    });
  } catch (error: any) {
    console.error('Error updating notification settings:', error);
    res.status(500).json({ success: false, message: 'Failed to save notification settings' });
  }
});

// 安全设置
router.get('/security', authenticate, authorize('admin'), async (req: Request, res: Response) => {
  try {
    const settings = await settingsService.getSecuritySettings();
    res.json({ success: true, data: settings });
  } catch (error: any) {
    console.error('Error getting security settings:', error);
    res.status(500).json({ success: false, message: 'Failed to get security settings' });
  }
});

router.put('/security', authenticate, authorize('admin'), async (req: Request, res: Response) => {
  try {
    await settingsService.updateSecuritySettings(req.body);
    res.json({ 
      success: true, 
      message: 'Security settings saved successfully' 
    });
  } catch (error: any) {
    console.error('Error updating security settings:', error);
    res.status(500).json({ success: false, message: 'Failed to save security settings' });
  }
});

// 数据库设置
router.get('/database', authenticate, authorize('admin'), async (req: Request, res: Response) => {
  try {
    const settings = await settingsService.getDatabaseSettings();
    res.json({ success: true, data: settings });
  } catch (error: any) {
    console.error('Error getting database settings:', error);
    res.status(500).json({ success: false, message: 'Failed to get database settings' });
  }
});

router.put('/database', authenticate, authorize('admin'), async (req: Request, res: Response) => {
  try {
    await settingsService.updateDatabaseSettings(req.body);
    res.json({ 
      success: true, 
      message: 'Database settings saved successfully' 
    });
  } catch (error: any) {
    console.error('Error updating database settings:', error);
    res.status(500).json({ success: false, message: 'Failed to save database settings' });
  }
});

router.get('/database/info', authenticate, authorize('admin'), async (req: Request, res: Response) => {
  try {
    const info = await settingsService.getDatabaseInfo();
    res.json({ success: true, data: info });
  } catch (error: any) {
    console.error('Error getting database info:', error);
    res.status(500).json({ success: false, message: 'Failed to get database info' });
  }
});

router.post('/database/backup', authenticate, authorize('admin'), async (req: Request, res: Response) => {
  try {
    const result = await settingsService.backupDatabase();
    res.json({ 
      success: true, 
      ...result
    });
  } catch (error: any) {
    console.error('Error backing up database:', error);
    res.status(500).json({ success: false, message: 'Failed to start database backup' });
  }
});

router.post('/database/optimize', authenticate, authorize('admin'), async (req: Request, res: Response) => {
  try {
    const result = await settingsService.optimizeDatabase();
    res.json({ 
      success: true, 
      ...result
    });
  } catch (error: any) {
    console.error('Error optimizing database:', error);
    res.status(500).json({ success: false, message: 'Failed to start database optimization' });
  }
});

// 通用设置
router.get('/general', authenticate, authorize('admin'), async (req: Request, res: Response) => {
  try {
    const settings = await settingsService.getGeneralSettings();
    res.json({ success: true, data: settings });
  } catch (error: any) {
    console.error('Error getting general settings:', error);
    res.status(500).json({ success: false, message: 'Failed to get general settings' });
  }
});

router.put('/general', authenticate, authorize('admin'), async (req: Request, res: Response) => {
  try {
    await settingsService.updateGeneralSettings(req.body);
    res.json({ 
      success: true, 
      message: 'General settings saved successfully' 
    });
  } catch (error: any) {
    console.error('Error updating general settings:', error);
    res.status(500).json({ success: false, message: 'Failed to save general settings' });
  }
});

// 网站设置
router.get('/site', authenticate, authorize('admin'), async (req: Request, res: Response) => {
  try {
    const settings = await settingsService.getSiteSettings();
    res.json({ success: true, data: settings });
  } catch (error: any) {
    console.error('Error getting site settings:', error);
    res.status(500).json({ success: false, message: 'Failed to get site settings' });
  }
});

router.put('/site', authenticate, authorize('admin'), async (req: Request, res: Response) => {
  try {
    await settingsService.updateSiteSettings(req.body);
    res.json({ 
      success: true, 
      message: 'Site settings saved successfully' 
    });
  } catch (error: any) {
    console.error('Error updating site settings:', error);
    res.status(500).json({ success: false, message: 'Failed to save site settings' });
  }
});

// 文件上传
router.post('/upload/logo', authenticate, authorize('admin'), upload.single('file'), async (req: Request, res: Response) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No file uploaded' });
    }

    const url = await settingsService.uploadLogo(req.file.path);
    
    res.json({ 
      success: true, 
      message: 'Logo uploaded successfully',
      url
    });
  } catch (error: any) {
    console.error('Error uploading logo:', error);
    res.status(500).json({ success: false, message: 'Failed to upload logo' });
  }
});

router.post('/upload/favicon', authenticate, authorize('admin'), upload.single('file'), async (req: Request, res: Response) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No file uploaded' });
    }

    const url = await settingsService.uploadFavicon(req.file.path);
    
    res.json({ 
      success: true, 
      message: 'Favicon uploaded successfully',
      url
    });
  } catch (error: any) {
    console.error('Error uploading favicon:', error);
    res.status(500).json({ success: false, message: 'Failed to upload favicon' });
  }
});

export default router;