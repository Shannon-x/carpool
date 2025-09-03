import { Request, Response } from 'express';
import asyncHandler from 'express-async-handler';
import { PaymentService } from '../services/payment.service';
import { AuthRequest } from '../middlewares/auth';
import Stripe from 'stripe';

const paymentService = new PaymentService();
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2023-10-16',
});

export const createPaymentIntent = asyncHandler(async (req: AuthRequest, res: Response) => {
  const result = await paymentService.createPaymentIntent(req.user!.id, req.body);
  
  res.json({
    success: true,
    data: result,
  });
});

export const confirmPayment = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  const payment = await paymentService.confirmPayment(id, req.user!.id);
  
  res.json({
    success: true,
    data: payment,
  });
});

export const getPayments = asyncHandler(async (req: AuthRequest, res: Response) => {
  const result = await paymentService.getPayments(req.user!.id, req.query);
  
  res.json({
    success: true,
    data: result,
  });
});

export const getPaymentStats = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { period } = req.query;
  const stats = await paymentService.getPaymentStats(
    req.user!.id,
    period as 'month' | 'quarter' | 'year'
  );
  
  res.json({
    success: true,
    data: stats,
  });
});

export const refundPayment = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  const payment = await paymentService.refundPayment(id, req.user!.id, req.body);
  
  res.json({
    success: true,
    data: payment,
  });
});

export const handleStripeWebhook = asyncHandler(async (req: Request, res: Response) => {
  const sig = req.headers['stripe-signature'] as string;

  try {
    const event = stripe.webhooks.constructEvent(
      req.body,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET!
    );

    await paymentService.handleWebhook(event);

    res.json({ received: true });
  } catch (err: any) {
    console.error('Webhook error:', err.message);
    res.status(400).send(`Webhook Error: ${err.message}`);
  }
});