import {
  CreateDateColumn,
  UpdateDateColumn,
  BeforeInsert,
  BeforeUpdate,
  AfterLoad,
} from 'typeorm';
import { Exclude, Transform } from 'class-transformer';

export abstract class BaseEntity {
  @CreateDateColumn()
  @Transform(({ value }) => value || new Date().toISOString())
  createdAt: Date;

  @UpdateDateColumn()
  @Transform(({ value }) => value || new Date().toISOString())
  updatedAt: Date;

  /**
   * 在插入前确保日期字段有值
   */
  @BeforeInsert()
  setDates() {
    if (!this.createdAt) {
      this.createdAt = new Date();
    }
    if (!this.updatedAt) {
      this.updatedAt = new Date();
    }
  }

  /**
   * 在更新前更新时间戳
   */
  @BeforeUpdate()
  updateDates() {
    this.updatedAt = new Date();
  }

  /**
   * 在加载后处理 null/undefined 值
   */
  @AfterLoad()
  sanitizeFields() {
    // 遍历所有属性
    Object.keys(this).forEach(key => {
      const value = (this as any)[key];
      
      // 处理字符串字段
      if (value === undefined || value === null) {
        const propertyType = Reflect.getMetadata('design:type', this, key);
        
        if (propertyType === String) {
          (this as any)[key] = '';
        } else if (propertyType === Boolean) {
          (this as any)[key] = false;
        } else if (propertyType === Number) {
          (this as any)[key] = 0;
        } else if (propertyType === Array) {
          (this as any)[key] = [];
        }
      }
    });
  }
}

/**
 * 装饰器：确保字符串字段不为 null
 */
export function NotNull(defaultValue: string = '') {
  return Transform(({ value }) => value ?? defaultValue);
}

/**
 * 装饰器：隐藏敏感字段
 */
export function HideField() {
  return Exclude({ toPlainOnly: true });
}

/**
 * 装饰器：转换空值为默认值
 */
export function DefaultValue<T>(defaultValue: T) {
  return Transform(({ value }) => value ?? defaultValue);
}