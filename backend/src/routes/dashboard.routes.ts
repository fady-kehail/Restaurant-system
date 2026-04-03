import { Router } from 'express';
import { getDashboardStats } from '../controllers/dashboard.controller';
import { getRevenueReport, getTopItemsReport } from '../controllers/dashboard.controller';
import { authenticate, authorize } from '../middleware/auth';

const dashboardRouter = Router();
const reportsRouter = Router();

dashboardRouter.get('/', authenticate, authorize('ADMIN'), getDashboardStats);

reportsRouter.get('/revenue', authenticate, authorize('ADMIN'), getRevenueReport);
reportsRouter.get('/top-items', authenticate, authorize('ADMIN'), getTopItemsReport);

export { dashboardRouter, reportsRouter };
