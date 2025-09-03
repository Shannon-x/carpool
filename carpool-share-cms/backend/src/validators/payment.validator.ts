import Joi from 'joi';

export const createPaymentIntentSchema = Joi.object({
  carpoolId: Joi.string().uuid().required(),
  amount: Joi.number().positive().required(),
  currency: Joi.string().length(3).default('CNY'),
});

export const confirmPaymentSchema = Joi.object({
  paymentIntentId: Joi.string().required(),
  paymentMethodId: Joi.string().required(),
});

export const paymentQuerySchema = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(20),
  carpoolId: Joi.string().uuid().optional(),
  status: Joi.string().valid('pending', 'processing', 'success', 'failed', 'refunded').optional(),
  startDate: Joi.date().iso().optional(),
  endDate: Joi.date().iso().optional(),
  sortBy: Joi.string().valid('amount', 'createdAt').default('createdAt'),
  sortOrder: Joi.string().valid('ASC', 'DESC').default('DESC'),
});

export const refundPaymentSchema = Joi.object({
  reason: Joi.string().max(500).optional(),
  amount: Joi.number().positive().optional(),
});