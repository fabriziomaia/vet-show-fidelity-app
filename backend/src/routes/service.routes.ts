import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { prisma } from '../config/prisma';
import { authenticate, requireAdmin } from '../middlewares/authenticate';
import { NotFoundError } from '../utils/AppError';

const router = Router();

const serviceSchema = z.object({
  categoryId: z.string().uuid(),
  name: z.string().min(1),
  description: z.string().optional(),
  basePrice: z.number().optional(),
  loyaltyEligible: z.boolean().default(true),
  pointRedemptionOk: z.boolean().default(true),
});

// Public: list eligible services
router.get('/', async (_req: Request, res: Response) => {
  const services = await prisma.service.findMany({
    where: { isActive: true },
    include: { category: true },
    orderBy: [{ category: { name: 'asc' } }, { name: 'asc' }],
  });
  res.json({ success: true, data: services });
});

router.get('/categories', async (_req: Request, res: Response) => {
  const categories = await prisma.serviceCategory.findMany({
    where: { isActive: true },
    include: { services: { where: { isActive: true } } },
    orderBy: { name: 'asc' },
  });
  res.json({ success: true, data: categories });
});

router.post('/', authenticate, requireAdmin, async (req: Request, res: Response) => {
  const data = serviceSchema.parse(req.body);
  const service = await prisma.service.create({ data, include: { category: true } });
  res.status(201).json({ success: true, data: service });
});

router.put('/:id', authenticate, requireAdmin, async (req: Request, res: Response) => {
  const data = serviceSchema.partial().parse(req.body);
  const service = await prisma.service.update({ where: { id: req.params.id }, data });
  res.json({ success: true, data: service });
});

router.delete('/:id', authenticate, requireAdmin, async (req: Request, res: Response) => {
  await prisma.service.update({ where: { id: req.params.id }, data: { isActive: false } });
  res.json({ success: true, message: 'Service deactivated' });
});

export default router;
