import { Router } from 'express';
import { dashboardController } from '../controllers/dashboard.controller';
import { authenticate, requireAdmin } from '../middlewares/authenticate';

const router = Router();

router.get('/metrics', authenticate, requireAdmin, dashboardController.getMetrics);
router.get('/activity', authenticate, requireAdmin, dashboardController.getRecentActivity);

export default router;
