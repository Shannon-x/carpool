import { Router } from 'express';
import { authenticate, authorize } from '../middlewares/auth';
import * as userController from '../controllers/user.controller';
import { validate } from '../middlewares/validation';
import { updateUserSchema, createUserSchema } from '../validators/user.validator';

const router = Router();

// All user routes require authentication
router.use(authenticate);

// User routes (for regular users)
router.get('/profile', userController.getProfile);
router.put('/profile', validate(updateUserSchema), userController.updateProfile);
router.get('/my-carpools', userController.getMyCarpools);
router.get('/my-payments', userController.getMyPayments);

// Admin routes
router.use(authorize('admin'));
router.get('/', userController.getAllUsers);
router.get('/:id', userController.getUserById);
router.post('/', validate(createUserSchema), userController.createUser);
router.put('/:id', validate(updateUserSchema), userController.updateUser);
router.delete('/:id', userController.deleteUser);
router.post('/:id/suspend', userController.suspendUser);
router.post('/:id/activate', userController.activateUser);

export default router;