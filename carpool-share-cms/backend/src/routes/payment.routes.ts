import { Router } from 'express';
import express from 'express';
import * as paymentController from '../controllers/payment.controller';
import { authenticate } from '../middlewares/auth';
import { validate, validateQuery } from '../middlewares/validation';
import {
  createPaymentIntentSchema,
  paymentQuerySchema,
  refundPaymentSchema,
} from '../validators/payment.validator';

const router = Router();

// Stripe webhook endpoint - no authentication needed
router.post(
  '/webhook/stripe',
  express.raw({ type: 'application/json' }),
  paymentController.handleStripeWebhook
);

// All other routes require authentication
router.use(authenticate);

router.post(
  '/create-checkout',
  validate(createPaymentIntentSchema),
  paymentController.createPaymentIntent
);

router.post(
  '/intent',
  validate(createPaymentIntentSchema),
  paymentController.createPaymentIntent
);

router.post('/:id/confirm', paymentController.confirmPayment);

router.get(
  '/',
  validateQuery(paymentQuerySchema),
  paymentController.getPayments
);

router.get('/stats', paymentController.getPaymentStats);

router.post(
  '/:id/refund',
  validate(refundPaymentSchema),
  paymentController.refundPayment
);

export default router;