import Joi from 'joi';

export const getTransactionsSchema = Joi.object({
  page: Joi.number().min(1).optional(),
  limit: Joi.number().min(1).max(100).optional(),
  status: Joi.string().valid('pending', 'processing', 'success', 'failed', 'refunded').optional(),
  search: Joi.string().optional(),
  startDate: Joi.date().optional(),
  endDate: Joi.date().optional(),
  sortBy: Joi.string().valid('createdAt', 'amount', 'status').optional(),
  sortOrder: Joi.string().valid('ASC', 'DESC').optional(),
  userId: Joi.string().uuid().optional(),
  carpoolId: Joi.string().uuid().optional(),
});