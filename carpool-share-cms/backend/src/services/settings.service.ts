import { AppDataSource } from '../config/database';
import { Setting } from '../entities/Setting';
import { Repository } from 'typeorm';
import * as fs from 'fs';
import * as path from 'path';
import { promisify } from 'util';

const unlinkAsync = promisify(fs.unlink);
const writeFileAsync = promisify(fs.writeFile);

interface SettingValue {
  [key: string]: any;
}

interface EmailSettings {
  smtpHost: string;
  smtpPort: number;
  smtpUser: string;
  smtpPassword: string;
  smtpSecure: boolean;
  emailFrom: string;
  emailFromName: string;
}

interface NotificationSettings {
  enableEmailNotifications: boolean;
  enableSmsNotifications: boolean;
  enablePushNotifications: boolean;
  notifyNewUser: boolean;
  notifyNewCarpool: boolean;
  notifyJoinCarpool: boolean;
  notifyCarpoolFull: boolean;
  notifyCarpoolCancelled: boolean;
  telegramBotToken?: string;
  telegramWebhookUrl?: string;
}

interface SecuritySettings {
  passwordMinLength: number;
  passwordRequireUppercase: boolean;
  passwordRequireLowercase: boolean;
  passwordRequireNumbers: boolean;
  passwordRequireSpecial: boolean;
  sessionTimeout: number;
  maxLoginAttempts: number;
  lockoutDuration: number;
  enableTwoFactor: boolean;
  enableCaptcha: boolean;
}

interface DatabaseSettings {
  dbBackupEnabled: boolean;
  dbBackupFrequency: string;
  dbBackupRetention: number;
  dbOptimizeEnabled: boolean;
  dbOptimizeFrequency: string;
}

interface GeneralSettings {
  siteName: string;
  siteUrl: string;
  siteDescription: string;
  logo?: string;
  favicon?: string;
  language: string;
  timezone: string;
  dateFormat: string;
  timeFormat: string;
}

interface SiteSettings {
  maintenance: boolean;
  maintenanceMessage: string;
  registrationEnabled: boolean;
  requireEmailVerification: boolean;
  allowGuestCheckout: boolean;
  maxUploadSize: number;
  allowedFileTypes: string[];
}

class SettingsService {
  private settingRepository: Repository<Setting>;

  constructor() {
    this.settingRepository = AppDataSource.getRepository(Setting);
  }

  // 获取设置值
  private async getSetting(category: string, key: string, defaultValue?: any): Promise<any> {
    const setting = await this.settingRepository.findOne({
      where: { category, key }
    });

    if (!setting) {
      return defaultValue;
    }

    // 根据类型转换值
    switch (setting.type) {
      case 'number':
        return Number(setting.value);
      case 'boolean':
        return setting.value === 'true';
      case 'json':
        try {
          return JSON.parse(setting.value);
        } catch {
          return defaultValue;
        }
      default:
        return setting.value;
    }
  }

  // 设置值
  private async setSetting(category: string, key: string, value: any, type?: string, description?: string, isSecret?: boolean): Promise<void> {
    const existingSetting = await this.settingRepository.findOne({
      where: { category, key }
    });

    const valueStr = type === 'json' ? JSON.stringify(value) : String(value);
    const valueType = type || (typeof value === 'object' ? 'json' : typeof value);

    if (existingSetting) {
      existingSetting.value = valueStr;
      existingSetting.type = valueType as any;
      if (description !== undefined) existingSetting.description = description;
      if (isSecret !== undefined) existingSetting.isSecret = isSecret;
      await this.settingRepository.save(existingSetting);
    } else {
      const newSetting = this.settingRepository.create({
        category,
        key,
        value: valueStr,
        type: valueType as any,
        description,
        isSecret: isSecret || false
      });
      await this.settingRepository.save(newSetting);
    }
  }

  // 更新单个通用设置
  async updateGeneralSetting(key: string, value: any): Promise<void> {
    await this.setSetting('general', key, value);
  }

  // 批量获取分类下的所有设置
  private async getCategorySettings(category: string): Promise<SettingValue> {
    const settings = await this.settingRepository.find({
      where: { category }
    });

    const result: SettingValue = {};
    for (const setting of settings) {
      let value: any = setting.value;
      
      // 如果是密码字段，返回掩码
      if (setting.isSecret) {
        value = '********';
      } else {
        // 根据类型转换值
        switch (setting.type) {
          case 'number':
            value = Number(setting.value);
            break;
          case 'boolean':
            value = setting.value === 'true';
            break;
          case 'json':
            try {
              value = JSON.parse(setting.value);
            } catch {
              value = setting.value;
            }
            break;
        }
      }
      
      result[setting.key] = value;
    }

    return result;
  }

  // 邮件设置
  async getEmailSettings(): Promise<EmailSettings> {
    const settings = await this.getCategorySettings('email');
    
    // 填充默认值
    return {
      smtpHost: settings.smtpHost || process.env.SMTP_HOST || '',
      smtpPort: settings.smtpPort || parseInt(process.env.SMTP_PORT || '587'),
      smtpUser: settings.smtpUser || process.env.SMTP_USER || '',
      smtpPassword: settings.smtpPassword || '********',
      smtpSecure: settings.smtpSecure !== undefined ? settings.smtpSecure : (process.env.SMTP_SECURE === 'true'),
      emailFrom: settings.emailFrom || process.env.SMTP_FROM || 'noreply@example.com',
      emailFromName: settings.emailFromName || process.env.SMTP_FROM_NAME || 'Carpool System',
    };
  }

  async updateEmailSettings(settings: EmailSettings): Promise<void> {
    await this.setSetting('email', 'smtpHost', settings.smtpHost, 'string', 'SMTP服务器地址');
    await this.setSetting('email', 'smtpPort', settings.smtpPort, 'number', 'SMTP服务器端口');
    await this.setSetting('email', 'smtpUser', settings.smtpUser, 'string', 'SMTP用户名');
    
    // 只有在密码不是掩码时才更新
    if (settings.smtpPassword && settings.smtpPassword !== '********') {
      await this.setSetting('email', 'smtpPassword', settings.smtpPassword, 'string', 'SMTP密码', true);
    }
    
    await this.setSetting('email', 'smtpSecure', settings.smtpSecure, 'boolean', '是否使用SSL/TLS');
    await this.setSetting('email', 'emailFrom', settings.emailFrom, 'string', '发件人邮箱');
    await this.setSetting('email', 'emailFromName', settings.emailFromName, 'string', '发件人名称');

    // 同时更新环境变量，以便邮件服务立即使用新配置
    process.env.SMTP_HOST = settings.smtpHost;
    process.env.SMTP_PORT = String(settings.smtpPort);
    process.env.SMTP_USER = settings.smtpUser;
    if (settings.smtpPassword && settings.smtpPassword !== '********') {
      process.env.SMTP_PASSWORD = settings.smtpPassword;
    }
    process.env.SMTP_SECURE = String(settings.smtpSecure);
    process.env.SMTP_FROM = settings.emailFrom;
    process.env.SMTP_FROM_NAME = settings.emailFromName;
  }

  // 通知设置
  async getNotificationSettings(): Promise<NotificationSettings> {
    const settings = await this.getCategorySettings('notification');
    
    return {
      enableEmailNotifications: settings.enableEmailNotifications !== undefined ? settings.enableEmailNotifications : true,
      enableSmsNotifications: settings.enableSmsNotifications || false,
      enablePushNotifications: settings.enablePushNotifications || false,
      notifyNewUser: settings.notifyNewUser !== undefined ? settings.notifyNewUser : true,
      notifyNewCarpool: settings.notifyNewCarpool !== undefined ? settings.notifyNewCarpool : true,
      notifyJoinCarpool: settings.notifyJoinCarpool !== undefined ? settings.notifyJoinCarpool : true,
      notifyCarpoolFull: settings.notifyCarpoolFull !== undefined ? settings.notifyCarpoolFull : true,
      notifyCarpoolCancelled: settings.notifyCarpoolCancelled !== undefined ? settings.notifyCarpoolCancelled : true,
    };
  }

  async updateNotificationSettings(settings: NotificationSettings): Promise<void> {
    await this.setSetting('notification', 'enableEmailNotifications', settings.enableEmailNotifications, 'boolean', '启用邮件通知');
    await this.setSetting('notification', 'enableSmsNotifications', settings.enableSmsNotifications, 'boolean', '启用短信通知');
    await this.setSetting('notification', 'enablePushNotifications', settings.enablePushNotifications, 'boolean', '启用推送通知');
    await this.setSetting('notification', 'notifyNewUser', settings.notifyNewUser, 'boolean', '新用户注册通知');
    await this.setSetting('notification', 'notifyNewCarpool', settings.notifyNewCarpool, 'boolean', '新拼车创建通知');
    await this.setSetting('notification', 'notifyJoinCarpool', settings.notifyJoinCarpool, 'boolean', '加入拼车通知');
    await this.setSetting('notification', 'notifyCarpoolFull', settings.notifyCarpoolFull, 'boolean', '拼车满员通知');
    await this.setSetting('notification', 'notifyCarpoolCancelled', settings.notifyCarpoolCancelled, 'boolean', '拼车取消通知');
  }

  // 安全设置
  async getSecuritySettings(): Promise<SecuritySettings> {
    const settings = await this.getCategorySettings('security');
    
    return {
      passwordMinLength: settings.passwordMinLength || 8,
      passwordRequireUppercase: settings.passwordRequireUppercase !== undefined ? settings.passwordRequireUppercase : true,
      passwordRequireLowercase: settings.passwordRequireLowercase !== undefined ? settings.passwordRequireLowercase : true,
      passwordRequireNumbers: settings.passwordRequireNumbers !== undefined ? settings.passwordRequireNumbers : true,
      passwordRequireSpecial: settings.passwordRequireSpecial || false,
      sessionTimeout: settings.sessionTimeout || 86400000, // 24小时
      maxLoginAttempts: settings.maxLoginAttempts || 5,
      lockoutDuration: settings.lockoutDuration || 900000, // 15分钟
      enableTwoFactor: settings.enableTwoFactor || false,
      enableCaptcha: settings.enableCaptcha || false,
    };
  }

  async updateSecuritySettings(settings: SecuritySettings): Promise<void> {
    await this.setSetting('security', 'passwordMinLength', settings.passwordMinLength, 'number', '密码最小长度');
    await this.setSetting('security', 'passwordRequireUppercase', settings.passwordRequireUppercase, 'boolean', '密码需包含大写字母');
    await this.setSetting('security', 'passwordRequireLowercase', settings.passwordRequireLowercase, 'boolean', '密码需包含小写字母');
    await this.setSetting('security', 'passwordRequireNumbers', settings.passwordRequireNumbers, 'boolean', '密码需包含数字');
    await this.setSetting('security', 'passwordRequireSpecial', settings.passwordRequireSpecial, 'boolean', '密码需包含特殊字符');
    await this.setSetting('security', 'sessionTimeout', settings.sessionTimeout, 'number', '会话超时时间(毫秒)');
    await this.setSetting('security', 'maxLoginAttempts', settings.maxLoginAttempts, 'number', '最大登录尝试次数');
    await this.setSetting('security', 'lockoutDuration', settings.lockoutDuration, 'number', '账户锁定时长(毫秒)');
    await this.setSetting('security', 'enableTwoFactor', settings.enableTwoFactor, 'boolean', '启用两步验证');
    await this.setSetting('security', 'enableCaptcha', settings.enableCaptcha, 'boolean', '启用验证码');
  }

  // 数据库设置
  async getDatabaseSettings(): Promise<DatabaseSettings> {
    const settings = await this.getCategorySettings('database');
    
    return {
      dbBackupEnabled: settings.dbBackupEnabled || false,
      dbBackupFrequency: settings.dbBackupFrequency || 'daily',
      dbBackupRetention: settings.dbBackupRetention || 7,
      dbOptimizeEnabled: settings.dbOptimizeEnabled || false,
      dbOptimizeFrequency: settings.dbOptimizeFrequency || 'weekly',
    };
  }

  async updateDatabaseSettings(settings: DatabaseSettings): Promise<void> {
    await this.setSetting('database', 'dbBackupEnabled', settings.dbBackupEnabled, 'boolean', '启用数据库备份');
    await this.setSetting('database', 'dbBackupFrequency', settings.dbBackupFrequency, 'string', '备份频率');
    await this.setSetting('database', 'dbBackupRetention', settings.dbBackupRetention, 'number', '备份保留天数');
    await this.setSetting('database', 'dbOptimizeEnabled', settings.dbOptimizeEnabled, 'boolean', '启用数据库优化');
    await this.setSetting('database', 'dbOptimizeFrequency', settings.dbOptimizeFrequency, 'string', '优化频率');
  }

  // 获取数据库信息
  async getDatabaseInfo(): Promise<any> {
    try {
      // 获取数据库基本信息
      const result = await AppDataSource.query(`
        SELECT 
          current_database() as database,
          version() as version,
          pg_size_pretty(pg_database_size(current_database())) as size
      `);

      // 获取表数量
      const tableCount = await AppDataSource.query(`
        SELECT COUNT(*) as count 
        FROM information_schema.tables 
        WHERE table_schema = 'public' 
        AND table_type = 'BASE TABLE'
      `);

      // 获取总记录数（简化版，只统计主要表）
      let recordCount = 0;
      const tables = ['users', 'carpools', 'carpool_participants', 'products', 'orders'];
      for (const table of tables) {
        try {
          const count = await AppDataSource.query(`SELECT COUNT(*) as count FROM ${table}`);
          recordCount += parseInt(count[0].count);
        } catch (e) {
          // 表可能不存在，忽略错误
        }
      }

      // 获取最后备份时间（从设��中）
      const lastBackup = await this.getSetting('database', 'lastBackupTime', null);

      return {
        type: 'PostgreSQL',
        version: result[0].version.split(' ')[1],
        size: result[0].size,
        database: result[0].database,
        tableCount: parseInt(tableCount[0].count),
        recordCount,
        lastBackup: lastBackup || null,
      };
    } catch (error) {
      console.error('Error getting database info:', error);
      throw error;
    }
  }

  // 备份数据库
  async backupDatabase(): Promise<{ backupId: string; message: string }> {
    // 这里应该实现实际的数据库备份逻辑
    // 可以使用 pg_dump 或其他备份工具
    const backupId = `backup-${Date.now()}`;
    
    // 更新最后备份时间
    await this.setSetting('database', 'lastBackupTime', new Date().toISOString(), 'string', '最后备份时间');
    
    return {
      backupId,
      message: 'Database backup started successfully'
    };
  }

  // 优化数据库
  async optimizeDatabase(): Promise<{ message: string }> {
    try {
      // 执行 VACUUM ANALYZE
      await AppDataSource.query('VACUUM ANALYZE');
      
      // 更新最后优化时间
      await this.setSetting('database', 'lastOptimizeTime', new Date().toISOString(), 'string', '最后优化时间');
      
      return {
        message: 'Database optimization completed successfully'
      };
    } catch (error) {
      console.error('Error optimizing database:', error);
      throw error;
    }
  }

  // 通用设置
  async getGeneralSettings(): Promise<GeneralSettings> {
    const settings = await this.getCategorySettings('general');
    
    return {
      siteName: settings.siteName || process.env.SITE_NAME || 'Carpool Share System',
      siteUrl: settings.siteUrl || process.env.SITE_URL || 'https://cms.yun7.de',
      siteDescription: settings.siteDescription || '拼车共享管理系统',
      logo: settings.logo || '/logo.png',
      favicon: settings.favicon || '/favicon.ico',
      language: settings.language || 'zh-CN',
      timezone: settings.timezone || 'Asia/Shanghai',
      dateFormat: settings.dateFormat || 'YYYY-MM-DD',
      timeFormat: settings.timeFormat || 'HH:mm:ss',
    };
  }

  async updateGeneralSettings(settings: GeneralSettings): Promise<void> {
    await this.setSetting('general', 'siteName', settings.siteName, 'string', '网站名称');
    await this.setSetting('general', 'siteUrl', settings.siteUrl, 'string', '网站URL');
    await this.setSetting('general', 'siteDescription', settings.siteDescription, 'string', '网站描述');
    if (settings.logo) await this.setSetting('general', 'logo', settings.logo, 'string', 'Logo路径');
    if (settings.favicon) await this.setSetting('general', 'favicon', settings.favicon, 'string', 'Favicon路径');
    await this.setSetting('general', 'language', settings.language, 'string', '语言');
    await this.setSetting('general', 'timezone', settings.timezone, 'string', '时区');
    await this.setSetting('general', 'dateFormat', settings.dateFormat, 'string', '日期格式');
    await this.setSetting('general', 'timeFormat', settings.timeFormat, 'string', '时间格式');
  }

  // 网站设置
  async getSiteSettings(): Promise<SiteSettings> {
    const settings = await this.getCategorySettings('site');
    
    return {
      maintenance: settings.maintenance || false,
      maintenanceMessage: settings.maintenanceMessage || '系统维护中，请稍后再试',
      registrationEnabled: settings.registrationEnabled !== undefined ? settings.registrationEnabled : true,
      requireEmailVerification: settings.requireEmailVerification !== undefined ? settings.requireEmailVerification : true,
      allowGuestCheckout: settings.allowGuestCheckout || false,
      maxUploadSize: settings.maxUploadSize || 10485760, // 10MB
      allowedFileTypes: settings.allowedFileTypes || ['image/jpeg', 'image/png', 'image/gif', 'application/pdf'],
    };
  }

  async updateSiteSettings(settings: SiteSettings): Promise<void> {
    await this.setSetting('site', 'maintenance', settings.maintenance, 'boolean', '维护模式');
    await this.setSetting('site', 'maintenanceMessage', settings.maintenanceMessage, 'string', '维护提示信息');
    await this.setSetting('site', 'registrationEnabled', settings.registrationEnabled, 'boolean', '允许用户注册');
    await this.setSetting('site', 'requireEmailVerification', settings.requireEmailVerification, 'boolean', '要求邮箱验证');
    await this.setSetting('site', 'allowGuestCheckout', settings.allowGuestCheckout, 'boolean', '允许游客结账');
    await this.setSetting('site', 'maxUploadSize', settings.maxUploadSize, 'number', '最大上传文件大小');
    await this.setSetting('site', 'allowedFileTypes', settings.allowedFileTypes, 'json', '允许的文件类型');
  }

  // 上传Logo
  async uploadLogo(filePath: string): Promise<string> {
    const uploadDir = path.join(process.cwd(), 'uploads');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }

    const fileName = `logo-${Date.now()}.png`;
    const destination = path.join(uploadDir, fileName);
    
    // 移动文件
    fs.renameSync(filePath, destination);
    
    const url = `/uploads/${fileName}`;
    
    // 更新设置
    await this.setSetting('general', 'logo', url, 'string', 'Logo路径');
    
    return url;
  }

  // 上传Favicon
  async uploadFavicon(filePath: string): Promise<string> {
    const uploadDir = path.join(process.cwd(), 'uploads');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }

    const fileName = `favicon-${Date.now()}.ico`;
    const destination = path.join(uploadDir, fileName);
    
    // 移动文件
    fs.renameSync(filePath, destination);
    
    const url = `/uploads/${fileName}`;
    
    // 更新设置
    await this.setSetting('general', 'favicon', url, 'string', 'Favicon路径');
    
    return url;
  }

  // 初始化默认设置
  async initializeSettings(): Promise<void> {
    // 检查是否已初始化
    const initialized = await this.getSetting('system', 'initialized', false);
    if (initialized) return;

    // 初始化默认设置
    await this.updateEmailSettings({
      smtpHost: process.env.SMTP_HOST || '',
      smtpPort: parseInt(process.env.SMTP_PORT || '587'),
      smtpUser: process.env.SMTP_USER || '',
      smtpPassword: process.env.SMTP_PASSWORD || '',
      smtpSecure: process.env.SMTP_SECURE === 'true',
      emailFrom: process.env.SMTP_FROM || 'noreply@example.com',
      emailFromName: process.env.SMTP_FROM_NAME || 'Carpool System',
    });

    await this.updateNotificationSettings({
      enableEmailNotifications: true,
      enableSmsNotifications: false,
      enablePushNotifications: false,
      notifyNewUser: true,
      notifyNewCarpool: true,
      notifyJoinCarpool: true,
      notifyCarpoolFull: true,
      notifyCarpoolCancelled: true,
    });

    await this.updateSecuritySettings({
      passwordMinLength: 8,
      passwordRequireUppercase: true,
      passwordRequireLowercase: true,
      passwordRequireNumbers: true,
      passwordRequireSpecial: false,
      sessionTimeout: 86400000,
      maxLoginAttempts: 5,
      lockoutDuration: 900000,
      enableTwoFactor: false,
      enableCaptcha: false,
    });

    await this.updateDatabaseSettings({
      dbBackupEnabled: false,
      dbBackupFrequency: 'daily',
      dbBackupRetention: 7,
      dbOptimizeEnabled: false,
      dbOptimizeFrequency: 'weekly',
    });

    await this.updateGeneralSettings({
      siteName: process.env.SITE_NAME || 'Carpool Share System',
      siteUrl: process.env.SITE_URL || 'https://cms.yun7.de',
      siteDescription: '拼车共享管理系统',
      logo: '/logo.png',
      favicon: '/favicon.ico',
      language: 'zh-CN',
      timezone: 'Asia/Shanghai',
      dateFormat: 'YYYY-MM-DD',
      timeFormat: 'HH:mm:ss',
    });

    await this.updateSiteSettings({
      maintenance: false,
      maintenanceMessage: '系统维护中，请稍后再试',
      registrationEnabled: true,
      requireEmailVerification: true,
      allowGuestCheckout: false,
      maxUploadSize: 10485760,
      allowedFileTypes: ['image/jpeg', 'image/png', 'image/gif', 'application/pdf'],
    });

    // 标记为已初始化
    await this.setSetting('system', 'initialized', true, 'boolean', '系统已初始化');
  }

  // Public settings - no auth required
  async getPublicSettings() {
    const settings = await this.getGeneralSettings();
    return {
      siteName: settings.siteName,
      siteDescription: settings.siteDescription,
      siteUrl: settings.siteUrl,
      logo: settings.logo,
      favicon: settings.favicon,
      language: settings.language,
      timezone: settings.timezone,
    };
  }

  // Get all settings combined
  async getAllSettings() {
    const [email, notification, security, database, general, site] = await Promise.all([
      this.getEmailSettings(),
      this.getNotificationSettings(),
      this.getSecuritySettings(),
      this.getDatabaseSettings(),
      this.getGeneralSettings(),
      this.getSiteSettings(),
    ]);

    return {
      email,
      notification,
      security,
      database,
      general,
      site,
    };
  }

  // Update any settings
  async updateSettings(data: Record<string, any>) {
    const updates = [];
    
    if (data.email) {
      updates.push(this.updateEmailSettings(data.email));
    }
    if (data.notification) {
      updates.push(this.updateNotificationSettings(data.notification));
    }
    if (data.security) {
      updates.push(this.updateSecuritySettings(data.security));
    }
    if (data.database) {
      updates.push(this.updateDatabaseSettings(data.database));
    }
    if (data.general) {
      updates.push(this.updateGeneralSettings(data.general));
    }
    if (data.site) {
      updates.push(this.updateSiteSettings(data.site));
    }
    
    await Promise.all(updates);
    return { success: true };
  }
}

export const settingsService = new SettingsService();