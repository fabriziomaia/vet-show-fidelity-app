import { Router, Request, Response } from 'express';
import { prisma } from '../config/prisma';
import { authenticate } from '../middlewares/authenticate';

const router = Router();

// Client: get my notifications
router.get('/', authenticate, async (req: Request, res: Response) => {
  const notifications = await prisma.notification.findMany({
    where: { clientId: req.user!.id },
    orderBy: { createdAt: 'desc' },
    take: 50,
  });
  res.json({ success: true, data: notifications });
});

// Client: mark as read
router.patch('/:id/read', authenticate, async (req: Request, res: Response) => {
  await prisma.notification.updateMany({
    where: { id: req.params.id, clientId: req.user!.id },
    data: { readAt: new Date() },
  });
  res.json({ success: true });
});

// Client: mark all as read
router.patch('/read-all', authenticate, async (req: Request, res: Response) => {
  await prisma.notification.updateMany({
    where: { clientId: req.user!.id, readAt: null },
    data: { readAt: new Date() },
  });
  res.json({ success: true });
});

export default router;
