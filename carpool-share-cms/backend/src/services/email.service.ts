import nodemailer from 'nodemailer';
import { logger } from '../utils/logger';

export class EmailService {
  private transporter: nodemailer.Transporter | null = null;

  constructor() {
    // Only create transporter if SMTP credentials are configured
    if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASSWORD) {
      this.transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: parseInt(process.env.SMTP_PORT || '587'),
        secure: process.env.SMTP_SECURE === 'true',
        auth: {
          user: process.env.SMTP_USER,
          pass: process.env.SMTP_PASSWORD,
        },
      });
    } else {
      logger.warn('Email service not configured. Email sending will be skipped.');
    }
  }

  async sendEmail(options: { to: string; subject: string; html: string }) {
    try {
      if (!this.transporter) {
        logger.warn('Email not sent - email service not configured');
        return { messageId: 'skipped' };
      }
      
      const info = await this.transporter.sendMail({
        from: process.env.EMAIL_FROM || process.env.SMTP_FROM,
        to: options.to,
        subject: options.subject,
        html: options.html,
      });

      logger.info('Email sent:', info.messageId);
      return info;
    } catch (error) {
      logger.error('Email sending failed:', error);
      throw error;
    }
  }

  // 旧的方法签名，保持向后兼容
  async sendEmailLegacy(to: string, subject: string, html: string) {
    return this.sendEmail({ to, subject, html });
  }

  async sendVerificationEmail(email: string, name: string, token: string) {
    const verificationUrl = `${process.env.FRONTEND_URL}/verify-email?token=${token}`;
    
    const html = `
      <h1>欢迎加入拼车合租平台, ${name}!</h1>
      <p>请点击下面的链接验证您的邮箱地址：</p>
      <a href="${verificationUrl}" style="display: inline-block; padding: 10px 20px; background-color: #007bff; color: white; text-decoration: none; border-radius: 5px;">验证邮箱</a>
      <p>或复制以下链接到浏览器：</p>
      <p>${verificationUrl}</p>
      <p>此链接24小时内有效。</p>
      <p>如果您没有注册账号，请忽略此邮件。</p>
    `;

    return this.sendEmail({ to: email, subject: '验证您的邮箱 - 拼车合租平台', html });
  }

  async sendPasswordResetEmail(email: string, name: string, token: string) {
    const resetUrl = `${process.env.FRONTEND_URL}/reset-password?token=${token}`;
    
    const html = `
      <h1>重置密码</h1>
      <p>您好 ${name}，</p>
      <p>我们收到了您的密码重置请求。请点击下面的链接重置密码：</p>
      <a href="${resetUrl}" style="display: inline-block; padding: 10px 20px; background-color: #007bff; color: white; text-decoration: none; border-radius: 5px;">重置密码</a>
      <p>或复制以下链接到浏览器：</p>
      <p>${resetUrl}</p>
      <p>此链接1小时内有效。</p>
      <p>如果您没有请求重置密码，请忽略此邮件。</p>
    `;

    return this.sendEmail({ to: email, subject: '重置密码 - 拼车合租平台', html });
  }

  async sendPaymentReminderEmail(email: string, name: string, carpoolTitle: string, daysLeft: number, amount: number) {
    const html = `
      <h1>付款提醒</h1>
      <p>您好 ${name}，</p>
      <p>您参与的拼车「${carpoolTitle}」将在 ${daysLeft} 天后到期。</p>
      <p>续费金额：¥${amount.toFixed(2)}</p>
      <p>请及时登录平台完成续费，以免影响您的使用。</p>
      <a href="${process.env.FRONTEND_URL}/carpools" style="display: inline-block; padding: 10px 20px; background-color: #28a745; color: white; text-decoration: none; border-radius: 5px;">立即续费</a>
      <p>如有疑问，请联系管理员。</p>
    `;

    return this.sendEmail({ to: email, subject: `付款提醒 - ${carpoolTitle}`, html });
  }

  async sendPaymentSuccessEmail(email: string, name: string, carpoolTitle: string, amount: number, nextPaymentDate: Date) {
    const html = `
      <h1>付款成功</h1>
      <p>您好 ${name}，</p>
      <p>您已成功支付拼车「${carpoolTitle}」的费用。</p>
      <p>支付金额：¥${amount.toFixed(2)}</p>
      <p>下次付款日期：${nextPaymentDate.toLocaleDateString('zh-CN')}</p>
      <p>感谢您的支持！</p>
    `;

    return this.sendEmail({ to: email, subject: `付款成功 - ${carpoolTitle}`, html });
  }

  async sendCarpoolJoinEmail(email: string, name: string, carpoolTitle: string, pricePerSeat: number) {
    const html = `
      <h1>成功加入拼车</h1>
      <p>您好 ${name}，</p>
      <p>您已成功加入拼车「${carpoolTitle}」。</p>
      <p>每期费用：¥${pricePerSeat.toFixed(2)}</p>
      <p>请登录平台查看详细信息和付款。</p>
      <a href="${process.env.FRONTEND_URL}/carpools" style="display: inline-block; padding: 10px 20px; background-color: #007bff; color: white; text-decoration: none; border-radius: 5px;">查看详情</a>
    `;

    return this.sendEmailLegacy(email, `成功加入拼车 - ${carpoolTitle}`, html);
  }
}

// 创建单例实例
export const emailService = new EmailService();