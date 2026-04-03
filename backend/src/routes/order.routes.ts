import { Router } from 'express';
import {
  getAllOrders,
  getOrderById,
  createOrder,
  updateOrderStatus,
  updateOrderItemStatus,
  getActiveOrders,
} from '../controllers/order.controller';
import { authenticate, authorize } from '../middleware/auth';

const router = Router();

router.get('/', authenticate, getAllOrders);
router.get('/active', authenticate, getActiveOrders);
router.get('/:id', authenticate, getOrderById);
router.post('/', authenticate, authorize('WAITER', 'ADMIN'), createOrder);
router.patch('/:id/status', authenticate, updateOrderStatus);
router.patch('/:id/items/:itemId/status', authenticate, authorize('KITCHEN', 'ADMIN'), updateOrderItemStatus);

export default router;
