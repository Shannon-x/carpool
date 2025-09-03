import { Router } from 'express';
import { authenticate, authorize } from '../middlewares/auth';
import * as transactionController from '../controllers/transaction.controller';
import { validateQuery } from '../middlewares/validation';
import { getTransactionsSchema } from '../validators/transaction.validator';

const router = Router();

// All transaction routes require authentication
router.use(authenticate);

// Get transactions (with filters)
router.get('/', validateQuery(getTransactionsSchema), transactionController.getTransactions);
router.get('/:id', transactionController.getTransactionById);

// Admin only routes
router.get('/admin/all', authorize('admin'), transactionController.getAllTransactions);
router.post('/:id/refund', authorize('admin'), transactionController.refundTransaction);

export default router;