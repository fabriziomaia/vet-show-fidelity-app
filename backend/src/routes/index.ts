import { Router } from 'express';
import authRoutes from './auth.routes';
import clientRoutes from './client.routes';
import contractRoutes from './contract.routes';
import pointsRoutes from './points.routes';
import redemptionRoutes from './redemption.routes';
import dashboardRoutes from './dashboard.routes';
import petRoutes from './pet.routes';
import serviceRoutes from './service.routes';
import notificationRoutes from './notification.routes';

const router = Router();

router.use('/auth', authRoutes);
router.use('/clients', clientRoutes);
router.use('/contracts', contractRoutes);
router.use('/points', pointsRoutes);
router.use('/redemptions', redemptionRoutes);
router.use('/dashboard', dashboardRoutes);
router.use('/pets', petRoutes);
router.use('/services', serviceRoutes);
router.use('/notifications', notificationRoutes);

export default router;
