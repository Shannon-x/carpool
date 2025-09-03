import { Router } from 'express';
import * as productController from '../controllers/product.controller';
import { authenticate, authorize } from '../middlewares/auth';
import { validate, validateQuery } from '../middlewares/validation';
import { cache, invalidateCacheMiddleware } from '../middlewares/cache';
import {
  createProductSchema,
  updateProductSchema,
  productQuerySchema,
} from '../validators/product.validator';
import { UserRole } from '../entities/User';

const router = Router();

// Public routes with caching
router.get(
  '/',
  validateQuery(productQuerySchema),
  cache({ ttl: 300, keyPrefix: 'products' }),
  productController.getProducts
);

router.get('/stats', authenticate, authorize(UserRole.ADMIN), productController.getProductStats);

router.get(
  '/:id',
  cache({ ttl: 600, keyPrefix: 'product' }),
  productController.getProduct
);

// Protected routes with cache invalidation
router.use(authenticate);

router.post(
  '/',
  authorize(UserRole.ADMIN),
  validate(createProductSchema),
  invalidateCacheMiddleware(['products:*', 'product:*']),
  productController.createProduct
);

router.put(
  '/:id',
  authorize(UserRole.ADMIN),
  validate(updateProductSchema),
  invalidateCacheMiddleware(['products:*', 'product:*']),
  productController.updateProduct
);

router.delete(
  '/:id',
  authorize(UserRole.ADMIN),
  invalidateCacheMiddleware(['products:*', 'product:*']),
  productController.deleteProduct
);

export default router;