import { Telegraf } from 'telegraf';
import { logger } from '../utils/logger';

export class TelegramService {
  private bot: Telegraf | null = null;

  constructor() {
    const token = process.env.TELEGRAM_BOT_TOKEN;
    if (token && token !== 'placeholder_bot_token' && token.includes(':')) {
      this.bot = new Telegraf(token);
      this.setupBot();
    } else {
      logger.info('Telegram bot not configured, skipping initialization');
    }
  }

  private setupBot() {
    if (!this.bot) return;

    this.bot.command('start', (ctx) => {
      const telegramId = ctx.from?.id.toString();
      const message = `欢迎使用拼车合租平台机器人！\n\n您的Telegram ID是：${telegramId}\n\n请在平台设置中绑定此ID以接收通知。`;
      ctx.reply(message);
    });

    this.bot.command('help', (ctx) => {
      const helpMessage = `
拼车合租平台机器人命令：

/start - 获取您的Telegram ID
/help - 显示帮助信息
/status - 查看绑定状态

如需绑定账号，请：
1. 使用 /start 获取您的Telegram ID
2. 登录平台，在个人设置中填写Telegram ID
3. 保存设置后即可接收通知
      `;
      ctx.reply(helpMessage);
    });

    this.bot.launch().then(() => {
      logger.info('Telegram bot started successfully');
    }).catch((error) => {
      logger.error('Failed to start Telegram bot:', error);
    });

    process.once('SIGINT', () => this.bot?.stop('SIGINT'));
    process.once('SIGTERM', () => this.bot?.stop('SIGTERM'));
  }

  async sendMessage(chatId: string, message: string, options?: any) {
    if (!this.bot) {
      throw new Error('Telegram bot not initialized');
    }

    try {
      await this.bot.telegram.sendMessage(chatId, message, {
        parse_mode: 'HTML',
        ...options
      });
      logger.info(`Telegram message sent to ${chatId}`);
    } catch (error) {
      logger.error(`Failed to send Telegram message to ${chatId}:`, error);
      throw error;
    }
  }

  async sendFormattedMessage(telegramId: string, title: string, content: string, buttons?: any[]) {
    if (!this.bot) {
      throw new Error('Telegram bot not initialized');
    }

    const message = `<b>${title}</b>\n\n${content}`;
    
    const options: any = {
      parse_mode: 'HTML',
    };

    if (buttons && buttons.length > 0) {
      options.reply_markup = {
        inline_keyboard: buttons,
      };
    }

    try {
      await this.bot.telegram.sendMessage(telegramId, message, options);
      logger.info(`Formatted Telegram message sent to ${telegramId}`);
    } catch (error) {
      logger.error(`Failed to send formatted Telegram message to ${telegramId}:`, error);
      throw error;
    }
  }
}

// 创建单例实例
export const telegramService = new TelegramService();