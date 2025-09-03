import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { v4 as uuidv4 } from 'uuid';
import { AppDataSource } from '../config/database';
import { User, UserStatus } from '../entities/User';
import { redis } from '../config/redis';
import { AppError } from '../utils/AppError';
import { EmailService } from './email.service';

export class AuthService {
  private userRepository = AppDataSource.getRepository(User);
  private emailService = new EmailService();

  async register(data: {
    email: string;
    password: string;
    name: string;
    phone?: string;
  }) {
    const existingUser = await this.userRepository.findOne({
      where: { email: data.email },
    });

    if (existingUser) {
      throw new AppError('Email already registered', 400);
    }

    const user = this.userRepository.create({
      ...data,
      id: uuidv4(),
    });

    await this.userRepository.save(user);

    const verificationToken = this.generateToken({ id: user.id, type: 'email_verification' }, '24h');
    await redis.set(`email_verification:${verificationToken}`, user.id, 'EX', 86400);

    // Try to send email but don't fail if it doesn't work
    try {
      await this.emailService.sendVerificationEmail(user.email, user.name, verificationToken);
    } catch (error) {
      // Log the error but continue with registration
      console.error('Failed to send verification email:', error);
    }

    const accessToken = this.generateAccessToken(user);
    const refreshToken = this.generateRefreshToken(user);

    return {
      user: this.sanitizeUser(user),
      accessToken,
      refreshToken,
    };
  }

  async login(email: string, password: string) {
    const user = await this.userRepository.findOne({
      where: { email },
    });

    if (!user || !(await user.comparePassword(password))) {
      throw new AppError('Invalid email or password', 401);
    }

    if (user.status !== 'active') {
      throw new AppError('Account is not active', 403);
    }

    user.lastLoginAt = new Date();
    await this.userRepository.save(user);

    const accessToken = this.generateAccessToken(user);
    const refreshToken = this.generateRefreshToken(user);

    return {
      user: this.sanitizeUser(user),
      accessToken,
      refreshToken,
    };
  }

  async refreshToken(refreshToken: string) {
    try {
      const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET!) as { id: string };
      
      const user = await this.userRepository.findOne({
        where: { id: decoded.id, status: UserStatus.ACTIVE },
      });

      if (!user) {
        throw new AppError('Invalid refresh token', 401);
      }

      const accessToken = this.generateAccessToken(user);
      const newRefreshToken = this.generateRefreshToken(user);

      return {
        user: this.sanitizeUser(user),
        accessToken,
        refreshToken: newRefreshToken,
      };
    } catch (error) {
      throw new AppError('Invalid refresh token', 401);
    }
  }

  async verifyEmail(token: string) {
    const userId = await redis.get(`email_verification:${token}`);
    
    if (!userId) {
      throw new AppError('Invalid or expired verification token', 400);
    }

    const user = await this.userRepository.findOne({
      where: { id: userId },
    });

    if (!user) {
      throw new AppError('User not found', 404);
    }

    user.emailVerified = true;
    await this.userRepository.save(user);

    await redis.del(`email_verification:${token}`);

    return { message: 'Email verified successfully' };
  }

  async forgotPassword(email: string) {
    const user = await this.userRepository.findOne({
      where: { email },
    });

    if (!user) {
      return { message: 'If the email exists, a reset link has been sent' };
    }

    const resetToken = this.generateToken({ id: user.id, type: 'password_reset' }, '1h');
    await redis.set(`password_reset:${resetToken}`, user.id, 'EX', 3600);

    await this.emailService.sendPasswordResetEmail(user.email, user.name, resetToken);

    return { message: 'If the email exists, a reset link has been sent' };
  }

  async resetPassword(token: string, newPassword: string) {
    const userId = await redis.get(`password_reset:${token}`);
    
    if (!userId) {
      throw new AppError('Invalid or expired reset token', 400);
    }

    const user = await this.userRepository.findOne({
      where: { id: userId },
    });

    if (!user) {
      throw new AppError('User not found', 404);
    }

    user.password = newPassword;
    await this.userRepository.save(user);

    await redis.del(`password_reset:${token}`);

    return { message: 'Password reset successfully' };
  }

  async changePassword(userId: string, currentPassword: string, newPassword: string) {
    const user = await this.userRepository.findOne({
      where: { id: userId },
    });

    if (!user) {
      throw new AppError('User not found', 404);
    }

    if (!(await user.comparePassword(currentPassword))) {
      throw new AppError('Current password is incorrect', 401);
    }

    user.password = newPassword;
    await this.userRepository.save(user);

    return { message: 'Password changed successfully' };
  }

  async updateProfile(userId: string, data: Partial<User>) {
    const user = await this.userRepository.findOne({
      where: { id: userId },
    });

    if (!user) {
      throw new AppError('User not found', 404);
    }

    Object.assign(user, data);
    await this.userRepository.save(user);

    return this.sanitizeUser(user);
  }

  private generateAccessToken(user: User): string {
    return jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      process.env.JWT_SECRET as string,
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' } as jwt.SignOptions
    );
  }

  private generateRefreshToken(user: User): string {
    return jwt.sign(
      { id: user.id },
      process.env.JWT_REFRESH_SECRET as string,
      { expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '30d' } as jwt.SignOptions
    );
  }

  private generateToken(payload: any, expiresIn: string): string {
    return jwt.sign(payload, process.env.JWT_SECRET as string, { expiresIn } as jwt.SignOptions);
  }

  private sanitizeUser(user: User) {
    const { password, ...sanitized } = user;
    return sanitized;
  }
}