import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  CreateDateColumn,
  UpdateDateColumn,
  JoinColumn,
} from 'typeorm';
import { User } from './User';
import { Carpool } from './Carpool';

@Entity('carpool_participants')
export class CarpoolParticipant {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => User, user => user.carpoolParticipations)
  @JoinColumn({ name: 'user_id' })
  user: User;

  @ManyToOne(() => Carpool, carpool => carpool.participants)
  @JoinColumn({ name: 'carpool_id' })
  carpool: Carpool;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  monthlyAmount: number;

  @Column({ type: 'date' })
  joinDate: Date;

  @Column({ type: 'date' })
  currentCycleStart: Date;

  @Column({ type: 'date' })
  currentCycleEnd: Date;

  @Column({
    type: 'enum',
    enum: ['active', 'expired', 'cancelled'],
    default: 'active'
  })
  status: string;

  @Column({ type: 'date', nullable: true })
  notifiedExpiry: Date;

  @Column({ type: 'text', nullable: true })
  notes: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}