import { Router } from 'express';
import { contractController } from '../controllers/contract.controller';
import { authenticate, requireAdmin, requireManagerOrAbove } from '../middlewares/authenticate';

const router = Router();

router.get('/', authenticate, requireAdmin, contractController.findAll);
router.post('/', authenticate, requireAdmin, contractController.create);
router.get('/:id', authenticate, requireAdmin, contractController.findById);
router.post('/:id/renew', authenticate, requireManagerOrAbove, contractController.renew);
router.post('/:id/cancel', authenticate, requireManagerOrAbove, contractController.cancel);

export default router;
