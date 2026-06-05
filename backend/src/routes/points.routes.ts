import { Router } from 'express';
import { pointsController } from '../controllers/points.controller';
import { authenticate, requireAdmin } from '../middlewares/authenticate';

const router = Router();

router.post('/payments', authenticate, requireAdmin, pointsController.confirmPayment);
router.post('/contributions', authenticate, requireAdmin, pointsController.registerContribution);
router.get('/balance/:petId', authenticate, pointsController.getBalance);
router.get('/history/:petId', authenticate, pointsController.getHistory);

export default router;
