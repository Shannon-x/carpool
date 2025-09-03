import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  OneToMany,
  BeforeInsert,
  BeforeUpdate,
} from 'typeorm';
import bcrypt from 'bcryptjs';
import { Exclude, Transform } from 'class-transformer';
import { IsEmail, IsNotEmpty, IsEnum, IsOptional } from 'class-validator';
import { Carpool } from './Carpool';
import { Participant } from './Participant';
import { Payment } from './Payment';
import { Notification } from './Notification';
import { CarpoolParticipant } from './CarpoolParticipant';
import { BaseEntity, NotNull, HideField, DefaultValue } from './BaseEntity';

export enum UserRole {
  USER = 'user',
  ADMIN = 'admin',
}

export enum UserStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  SUSPENDED = 'suspended',
}

@Entity('users')
export class User extends BaseEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  @IsEmail()
  @IsNotEmpty()
  @Transform(({ value }) => value?.toLowerCase())
  email: string;

  @Column({ nullable: true })
  @NotNull('')
  phone: string;

  @Column()
  @HideField()
  password: string;

  @Column()
  @IsNotEmpty()
  @NotNull('')
  name: string;

  @Column({ nullable: true })
  @NotNull('')
  avatar: string;

  @Column({
    type: 'enum',
    enum: UserRole,
    default: UserRole.USER,
  })
  @IsEnum(UserRole)
  @DefaultValue(UserRole.USER)
  role: UserRole;

  @Column({
    type: 'enum',
    enum: UserStatus,
    default: UserStatus.ACTIVE,
  })
  @IsEnum(UserStatus)
  @DefaultValue(UserStatus.ACTIVE)
  status: UserStatus;

  @Column({ default: false })
  @DefaultValue(false)
  emailVerified: boolean;

  @Column({ default: false })
  @DefaultValue(false)
  phoneVerified: boolean;

  @Column({ nullable: true })
  @NotNull('')
  telegramId: string;

  @Column({ nullable: true })
  @NotNull('')
  telegramUsername: string;

  @Column({ default: true })
  @DefaultValue(true)
  emailNotifications: boolean;

  @Column({ default: true })
  @DefaultValue(true)
  telegramNotifications: boolean;

  @Column({ nullable: true })
  @Transform(({ value }) => value || null)
  lastLoginAt: Date;

  @Column({ type: 'jsonb', nullable: true })
  @Transform(({ value }) => value || {})
  preferences: Record<string, any>;

  // Add some required fields for code compatibility
  @Column({ default: true })
  @DefaultValue(true)
  isActive: boolean;

  @Column({ nullable: true })
  @NotNull('')
  phoneNumber: string;

  @OneToMany(() => Carpool, (carpool) => carpool.creator)
  @Transform(({ value }) => value || [])
  createdCarpools: Carpool[];

  @OneToMany(() => Participant, (participant) => participant.user)
  @Transform(({ value }) => value || [])
  participations: Participant[];

  @OneToMany(() => CarpoolParticipant, (participant) => participant.user)
  @Transform(({ value }) => value || [])
  carpoolParticipations: CarpoolParticipant[];

  @OneToMany(() => Payment, (payment) => payment.user)
  @Transform(({ value }) => value || [])
  payments: Payment[];

  @OneToMany(() => Notification, (notification) => notification.user)
  @Transform(({ value }) => value || [])
  notifications: Notification[];

  @BeforeInsert()
  @BeforeUpdate()
  async hashPassword() {
    if (this.password && !this.password.startsWith('$2')) {
      this.password = await bcrypt.hash(this.password, 10);
    }
  }

  async comparePassword(candidatePassword: string): Promise<boolean> {
    return bcrypt.compare(candidatePassword, this.password);
  }

  /**
   * 返回安全的用户信息（去除敏感字段）
   */
  toSafeObject() {
    const { password, ...safeUser } = this;
    return safeUser;
  }
}