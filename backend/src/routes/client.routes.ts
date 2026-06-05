import { Router } from 'express';
import { clientController } from '../controllers/client.controller';
import { authenticate, requireAdmin } from '../middlewares/authenticate';

const router = Router();

// Admin routes
router.get('/', authenticate, requireAdmin, clientController.findAll);
router.post('/', authenticate, requireAdmin, clientController.create);
router.get('/:id', authenticate, requireAdmin, clientController.findById);
router.put('/:id', authenticate, requireAdmin, clientController.update);
router.delete('/:id', authenticate, requireAdmin, clientController.deactivate);

// Client self-service
router.get('/me/profile', authenticate, clientController.myProfile);

export default router;
