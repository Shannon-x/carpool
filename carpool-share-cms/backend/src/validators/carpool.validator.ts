import Joi from 'joi';

export const createCarpoolSchema = Joi.object({
  title: Joi.string().min(2).max(100).required(),
  description: Joi.string().max(500).optional(),
  productId: Joi.string().uuid().required(),
  pricePerSeat: Joi.number().positive().required(),
  totalSeats: Joi.number().integer().min(2).max(20).required(),
  startDate: Joi.date().iso().required(),
  endDate: Joi.date().iso().greater(Joi.ref('startDate')).optional(),
  accountCredentials: Joi.string().optional(),
  autoRenew: Joi.boolean().default(true),
  rules: Joi.array().items(Joi.string()).optional(),
  metadata: Joi.object().optional(),
});

export const updateCarpoolSchema = Joi.object({
  title: Joi.string().min(2).max(100).optional(),
  description: Joi.string().max(500).optional(),
  pricePerSeat: Joi.number().positive().optional(),
  totalSeats: Joi.number().integer().min(2).max(20).optional(),
  endDate: Joi.date().iso().optional(),
  accountCredentials: Joi.string().optional(),
  autoRenew: Joi.boolean().optional(),
  rules: Joi.array().items(Joi.string()).optional(),
  metadata: Joi.object().optional(),
});

export const carpoolQuerySchema = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(20),
  status: Joi.string().valid('recruiting', 'full', 'active', 'expired', 'cancelled').optional(),
  productId: Joi.string().uuid().optional(),
  creatorId: Joi.string().uuid().optional(),
  search: Joi.string().optional(),
  sortBy: Joi.string().valid('title', 'pricePerSeat', 'createdAt').default('createdAt'),
  sortOrder: Joi.string().valid('ASC', 'DESC').default('DESC'),
});

export const joinCarpoolSchema = Joi.object({
  notes: Joi.string().max(200).optional(),
});

export const updateParticipantSchema = Joi.object({
  notes: Joi.string().max(200).optional(),
  status: Joi.string().valid('active', 'cancelled').optional(),
});