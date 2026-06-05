import { Router } from 'express';
import { redemptionController } from '../controllers/redemption.controller';
import { authenticate, requireAdmin } from '../middlewares/authenticate';

const router = Router();

router.get('/', authenticate, requireAdmin, redemptionController.findAll);
router.post('/', authenticate, redemptionController.request);
router.post('/:id/review', authenticate, requireAdmin, redemptionController.review);
router.post('/:id/complete', authenticate, requireAdmin, redemptionController.complete);

export default router;
