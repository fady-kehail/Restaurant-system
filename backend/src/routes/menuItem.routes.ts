import { Router } from 'express';
import {
  getAllMenuItems,
  getMenuItemById,
  createMenuItem,
  updateMenuItem,
  deleteMenuItem,
  toggleMenuItemAvailability,
} from '../controllers/menuItem.controller';
import { authenticate, authorize } from '../middleware/auth';

const router = Router();

router.get('/', authenticate, getAllMenuItems);
router.get('/:id', authenticate, getMenuItemById);
router.post('/', authenticate, authorize('ADMIN'), createMenuItem);
router.put('/:id', authenticate, authorize('ADMIN'), updateMenuItem);
router.delete('/:id', authenticate, authorize('ADMIN'), deleteMenuItem);
router.patch('/:id/toggle', authenticate, authorize('ADMIN'), toggleMenuItemAvailability);

export default router;
