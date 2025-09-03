import { Transform } from 'class-transformer';
import { BaseEntity } from '../entities/BaseEntity';

/**
 * 将所有 Entity 更新为使用 BaseEntity 的脚本
 * 
 * 这是一个参考实现，展示如何更新其他 Entity
 */

// Carpool Entity 更新示例
/*
@Entity('carpools')
export class Carpool extends BaseEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  @NotNull('')
  title: string;

  @Column('text')
  @NotNull('')
  description: string;

  @Column({ nullable: true })
  @NotNull('')
  image: string;

  @ManyToOne(() => User, user => user.createdCarpools)
  @Transform(({ value }) => value || null)
  creator: User;

  @OneToMany(() => CarpoolParticipant, participant => participant.carpool)
  @Transform(({ value }) => value || [])
  participants: CarpoolParticipant[];
}
*/

// Product Entity 更新示例
/*
@Entity('products')
export class Product extends BaseEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  @NotNull('')
  name: string;

  @Column('text')
  @NotNull('')
  description: string;

  @Column({ nullable: true })
  @NotNull('')
  logo: string;

  @Column('decimal', { precision: 10, scale: 2 })
  @Transform(({ value }) => parseFloat(value) || 0)
  originalPrice: number;

  @OneToMany(() => Carpool, carpool => carpool.product)
  @Transform(({ value }) => value || [])
  carpools: Carpool[];
}
*/

// 通用的实体转换建议：
// 1. 继承 BaseEntity 以获得统一的日期处理和数据清理
// 2. 对所有可空字符串字段使用 @NotNull('') 装饰器
// 3. 对敏感字段使用 @HideField() 装饰器
// 4. 对数字字段使用 @Transform 确保类型正确
// 5. 对关系字段使用 @Transform 处理空值

export const entityUpdateGuide = `
Entity 更新指南：

1. 更新 import 语句：
   import { BaseEntity, NotNull, HideField, DefaultValue } from './BaseEntity';
   import { Transform } from 'class-transformer';

2. 让 Entity 类继承 BaseEntity：
   export class YourEntity extends BaseEntity

3. 移除 @CreateDateColumn 和 @UpdateDateColumn（已在 BaseEntity 中）

4. 为可空字符串字段添加装饰器：
   @Column({ nullable: true })
   @NotNull('')
   fieldName: string;

5. 为敏感字段添加装饰器：
   @Column()
   @HideField()
   password: string;

6. 为数字字段添加转换：
   @Column('decimal')
   @Transform(({ value }) => parseFloat(value) || 0)
   price: number;

7. 为关系字段添加转换：
   @OneToMany(() => Child, child => child.parent)
   @Transform(({ value }) => value || [])
   children: Child[];
`;