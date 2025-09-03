import bcrypt from 'bcryptjs';
import { AppDataSource } from '../config/database';
import { User, UserRole, UserStatus } from '../entities/User';
import { logger } from './logger';

export async function createDefaultAdmin(): Promise<void> {
  try {
    if (!AppDataSource.isInitialized) {
      await AppDataSource.initialize();
    }

    const userRepository = AppDataSource.getRepository(User);
    
    const adminEmail = 'admin@cms.yun7.de';
    
    // 检查管理员是否已存在
    const existingAdmin = await userRepository.findOne({
      where: { email: adminEmail }
    });
    
    if (existingAdmin) {
      logger.info('Admin user already exists');
      return;
    }
    
    // 创建新管理员
    const hashedPassword = await bcrypt.hash('Admin@123456', 10);
    
    const admin = userRepository.create({
      email: adminEmail,
      password: hashedPassword,
      name: 'Admin',
      role: UserRole.ADMIN,
      status: UserStatus.ACTIVE,
      isActive: true,
      emailVerified: true,
      phoneNumber: '',
      createdAt: new Date(),
      updatedAt: new Date()
    });
    
    await userRepository.save(admin);
    logger.info('Default admin user created successfully');
    
  } catch (error) {
    logger.error('Failed to create default admin:', error);
    // 不抛出错误，允许系统继续运行
  }
}