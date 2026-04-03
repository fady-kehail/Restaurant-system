import { Router } from 'express';
import {
  getAllTables,
  getTableById,
  createTable,
  updateTable,
  updateTableStatus,
  deleteTable,
} from '../controllers/table.controller';
import { authenticate, authorize } from '../middleware/auth';

const router = Router();

router.get('/', authenticate, getAllTables);
router.get('/:id', authenticate, getTableById);
router.post('/', authenticate, authorize('ADMIN'), createTable);
router.put('/:id', authenticate, authorize('ADMIN'), updateTable);
router.patch('/:id/status', authenticate, authorize('ADMIN', 'WAITER'), updateTableStatus);
router.delete('/:id', authenticate, authorize('ADMIN'), deleteTable);

export default router;
