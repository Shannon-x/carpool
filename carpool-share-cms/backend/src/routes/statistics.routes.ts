import { Router } from 'express';
import { authenticate, authorize } from '../middlewares/auth';
import * as statisticsController from '../controllers/statistics.controller';

const router = Router();

// All statistics routes require authentication
router.use(authenticate);

// Public statistics (for authenticated users)
router.get('/overview', statisticsController.getOverview);
router.get('/revenue', statisticsController.getRevenue);
router.get('/user-growth', statisticsController.getUserGrowth);
router.get('/carpool-stats', statisticsController.getCarpoolStats);

// Admin only statistics
router.get('/admin/detailed', authorize('admin'), statisticsController.getDetailedStats);

export default router;