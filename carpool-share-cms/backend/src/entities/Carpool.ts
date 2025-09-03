import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  OneToMany,
  JoinColumn,
} from 'typeorm';
import { User } from './User';
import { Product } from './Product';
import { Participant } from './Participant';
import { Payment } from './Payment';

export enum CarpoolStatus {
  RECRUITING = 'recruiting',
  FULL = 'full',
  ACTIVE = 'active',
  EXPIRED = 'expired',
  CANCELLED = 'cancelled',
}

@Entity('carpools')
export class Carpool {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  title: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @ManyToOne(() => User, (user) => user.createdCarpools)
  @JoinColumn({ name: 'creatorId' })
  creator: User;

  @Column()
  creatorId: string;

  @ManyToOne(() => Product, (product) => product.carpools)
  @JoinColumn({ name: 'productId' })
  product: Product;

  @Column()
  productId: string;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  pricePerSeat: number;

  @Column()
  totalSeats: number;

  @Column({ default: 0 })
  occupiedSeats: number;

  @Column({
    type: 'enum',
    enum: CarpoolStatus,
    default: CarpoolStatus.RECRUITING,
  })
  status: CarpoolStatus;

  @Column({ type: 'date' })
  startDate: Date;

  @Column({ type: 'date', nullable: true })
  endDate: Date;

  @Column({ nullable: true })
  accountCredentials: string;

  @Column({ default: true })
  autoRenew: boolean;

  @Column({ type: 'jsonb', nullable: true })
  rules: string[];

  @Column({ type: 'jsonb', nullable: true })
  metadata: Record<string, any>;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @OneToMany(() => Participant, (participant) => participant.carpool)
  participants: Participant[];

  @OneToMany(() => Payment, (payment) => payment.carpool)
  payments: Payment[];
}