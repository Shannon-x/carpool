import Joi from 'joi';

export const createUserSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().min(6).required(),
  name: Joi.string().min(2).max(50).required(),
  phone: Joi.string().pattern(/^[0-9+\-\s]+$/).optional(),
  role: Joi.string().valid('user', 'admin').optional(),
});

export const updateUserSchema = Joi.object({
  name: Joi.string().min(2).max(50).optional(),
  phone: Joi.string().pattern(/^[0-9+\-\s]+$/).optional(),
  avatar: Joi.string().uri().optional(),
  role: Joi.string().valid('user', 'admin').optional(),
  status: Joi.string().valid('active', 'inactive', 'suspended').optional(),
  emailVerified: Joi.boolean().optional(),
  phoneVerified: Joi.boolean().optional(),
  emailNotifications: Joi.boolean().optional(),
  telegramNotifications: Joi.boolean().optional(),
});