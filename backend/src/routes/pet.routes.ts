import { Router } from 'express';
import { Request, Response } from 'express';
import { z } from 'zod';
import { prisma } from '../config/prisma';
import { authenticate, requireAdmin } from '../middlewares/authenticate';
import { NotFoundError } from '../utils/AppError';
import { PetSpecies, PetSize } from '@prisma/client';

const router = Router();

const createSchema = z.object({
  clientId: z.string().uuid(),
  name: z.string().min(1),
  species: z.nativeEnum(PetSpecies),
  breed: z.string().optional(),
  size: z.nativeEnum(PetSize).optional(),
  birthDate: z.coerce.date().optional(),
  weight: z.number().optional(),
  notes: z.string().optional(),
});

const querySchema = z.object({
  page: z.coerce.number().min(1).default(1),
  limit: z.coerce.number().min(1).max(100).default(20),
  search: z.string().optional(),
  clientId: z.string().uuid().optional(),
});

router.get('/', authenticate, requireAdmin, async (req: Request, res: Response) => {
  const { page, limit, search, clientId } = querySchema.parse(req.query);
  const skip = (page - 1) * limit;
  const where: any = { isActive: true };
  if (clientId) where.clientId = clientId;
  if (search) {
    where.OR = [
      { name: { contains: search, mode: 'insensitive' } },
      { breed: { contains: search, mode: 'insensitive' } },
      { client: { name: { contains: search, mode: 'insensitive' } } },
    ];
  }

  const [data, total] = await Promise.all([
    prisma.pet.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' },
      include: { client: { omit: { passwordHash: true } }, reserveFund: true },
    }),
    prisma.pet.count({ where }),
  ]);

  res.json({ success: true, data, meta: { page, limit, total, totalPages: Math.ceil(total / limit) } });
});

router.get('/:id', authenticate, async (req: Request, res: Response) => {
  const pet = await prisma.pet.findUnique({
    where: { id: req.params.id },
    include: {
      client: { omit: { passwordHash: true } },
      reserveFund: true,
      contracts: { include: { plan: true }, orderBy: { createdAt: 'desc' } },
    },
  });
  if (!pet) throw new NotFoundError('Pet');
  res.json({ success: true, data: pet });
});

router.post('/', authenticate, requireAdmin, async (req: Request, res: Response) => {
  const data = createSchema.parse(req.body);
  const pet = await prisma.pet.create({
    data,
    include: { client: { omit: { passwordHash: true } } },
  });
  // Create reserve fund
  await prisma.reserveFund.upsert({
    where: { petId: pet.id },
    update: {},
    create: { petId: pet.id, totalReserve: 0 },
  });
  res.status(201).json({ success: true, data: pet });
});

router.put('/:id', authenticate, requireAdmin, async (req: Request, res: Response) => {
  const data = createSchema.partial().parse(req.body);
  const pet = await prisma.pet.update({ where: { id: req.params.id }, data });
  res.json({ success: true, data: pet });
});

// Client: get my pets
router.get('/mine/list', authenticate, async (req: Request, res: Response) => {
  const pets = await prisma.pet.findMany({
    where: { clientId: req.user!.id, isActive: true },
    include: {
      reserveFund: true,
      contracts: { where: { status: 'ACTIVE' }, include: { plan: true } },
    },
  });
  res.json({ success: true, data: pets });
});

export default router;
