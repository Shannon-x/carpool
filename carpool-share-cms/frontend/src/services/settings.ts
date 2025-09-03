import { api } from './api';

export interface GeneralSettings {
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

export interface EmailSettings {
  smtpHost: string;
  smtpPort: number;
  smtpUser: string;
  smtpPassword: string;
  smtpSecure: boolean;
  emailFrom: string;
  emailFromName: string;
}

export interface NotificationSettings {
  enableEmailNotifications: boolean;
  enableSmsNotifications: boolean;
  enablePushNotifications: boolean;
  notifyNewUser: boolean;
  notifyNewCarpool: boolean;
  notifyJoinCarpool: boolean;
  notifyCarpoolFull: boolean;
  notifyCarpoolCancelled: boolean;
}

export interface SecuritySettings {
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

export interface DatabaseSettings {
  dbBackupEnabled: boolean;
  dbBackupFrequency: string;
  dbBackupRetention: number;
  dbOptimizeEnabled: boolean;
  dbOptimizeFrequency: string;
}

export interface DatabaseInfo {
  type: string;
  version: string;
  size: string;
  tableCount: number;
  recordCount: number;
  lastBackup: string;
}

export const settingsService = {
  // 通用设置
  getGeneralSettings: () => api.get('/settings/general'),
  updateGeneralSettings: (data: GeneralSettings) => api.put('/settings/general', data),
  
  // 邮件设置
  getEmailSettings: () => api.get('/settings/email'),
  updateEmailSettings: (data: EmailSettings) => api.put('/settings/email', data),
  testEmail: (email: string) => api.post('/settings/email/test', { email }),
  
  // 通知设置
  getNotificationSettings: () => api.get('/settings/notification'),
  updateNotificationSettings: (data: NotificationSettings) => api.put('/settings/notification', data),
  
  // 安全设置
  getSecuritySettings: () => api.get('/settings/security'),
  updateSecuritySettings: (data: SecuritySettings) => api.put('/settings/security', data),
  
  // 数据库设置
  getDatabaseSettings: () => api.get('/settings/database'),
  updateDatabaseSettings: (data: DatabaseSettings) => api.put('/settings/database', data),
  getDatabaseInfo: () => api.get('/settings/database/info'),
  backupDatabase: () => api.post('/settings/database/backup'),
  optimizeDatabase: () => api.post('/settings/database/optimize'),
  
  // 文件���传
  uploadLogo: (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    return api.post('/settings/upload/logo', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
  
  uploadFavicon: (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    return api.post('/settings/upload/favicon', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
  
  // 网站设置
  getSiteSettings: () => api.get('/settings/site'),
  updateSiteSettings: (data: any) => api.put('/settings/site', data),
};