import { Router } from 'express';
import { authController } from '../controllers/auth.controller';
import { authenticate } from '../middlewares/authenticate';

const router = Router();

router.post('/admin/login', authController.adminLogin);
router.post('/client/login', authController.clientLogin);
router.post('/refresh', authController.refresh);
router.get('/me', authenticate, authController.me);

export default router;
