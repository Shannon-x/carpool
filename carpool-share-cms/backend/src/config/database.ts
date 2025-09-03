import { DataSource, DataSourceOptions } from 'typeorm';
import dotenv from 'dotenv';
import path from 'path';

dotenv.config();

// 简化的数据库配置 - 适用于本地外部数据库
const databaseConfig: DataSourceOptions = {
  type: 'postgres',
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432'),
  username: process.env.DB_USERNAME || 'carpool_user',
  password: process.env.DB_PASSWORD || 'password',
  database: process.env.DB_DATABASE || 'carpool_share_cms',
  
  // 基础连接池配置
  extra: {
    max: parseInt(process.env.DB_POOL_MAX || '10'), // 降低默认值
    min: parseInt(process.env.DB_POOL_MIN || '2'),  // 降低默认值
  },
  
  // 开发环境自动同步，生产环境使用迁移
  synchronize: process.env.NODE_ENV === 'development',
  
  // 日志配置 - 开发环境开启
  logging: process.env.NODE_ENV === 'development',
  
  // 实体和迁移
  entities: [path.join(__dirname, '../entities/*.{ts,js}')],
  migrations: [path.join(__dirname, '../migrations/*.{ts,js}')],
  
  // 连接超时设置
  connectTimeoutMS: 20000, // 20秒
};

export const AppDataSource = new DataSource(databaseConfig);

// 导出配置用于CLI工具
export default databaseConfig;