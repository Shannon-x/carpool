import Joi from 'joi';
import { ProductCategory, BillingCycle } from '../entities/Product';

export const createProductSchema = Joi.object({
  name: Joi.string().min(2).max(100).required(),
  description: Joi.string().max(500).optional(),
  logo: Joi.string().uri().optional(),
  category: Joi.string()
    .valid(...Object.values(ProductCategory))
    .required(),
  originalPrice: Joi.number().positive().required(),
  billingCycle: Joi.string()
    .valid(...Object.values(BillingCycle))
    .required(),
  officialUrl: Joi.string().uri().optional(),
  maxSeats: Joi.number().integer().min(1).max(100).required(),
  features: Joi.array().items(Joi.string()).optional(),
  metadata: Joi.object().optional(),
});

export const updateProductSchema = Joi.object({
  name: Joi.string().min(2).max(100).optional(),
  description: Joi.string().max(500).optional(),
  logo: Joi.string().uri().optional(),
  category: Joi.string()
    .valid(...Object.values(ProductCategory))
    .optional(),
  originalPrice: Joi.number().positive().optional(),
  billingCycle: Joi.string()
    .valid(...Object.values(BillingCycle))
    .optional(),
  officialUrl: Joi.string().uri().optional(),
  maxSeats: Joi.number().integer().min(1).max(100).optional(),
  features: Joi.array().items(Joi.string()).optional(),
  metadata: Joi.object().optional(),
  isActive: Joi.boolean().optional(),
});

export const productQuerySchema = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(20),
  category: Joi.string()
    .valid(...Object.values(ProductCategory))
    .optional(),
  search: Joi.string().optional(),
  isActive: Joi.boolean().optional(),
  sortBy: Joi.string().valid('name', 'price', 'createdAt').default('createdAt'),
  sortOrder: Joi.string().valid('ASC', 'DESC').default('DESC'),
});