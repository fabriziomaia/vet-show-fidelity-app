import { Request, Response } from 'express';
import { z } from 'zod';
import { pointsService } from '../services/points.service';

const paymentSchema = z.object({
  contractId: z.string().uuid(),
  petId: z.string().uuid(),
  amount: z.number().positive(),
  paymentDate: z.coerce.date(),
  referenceMonth: z.string().optional(),
  notes: z.string().optional(),
});

const contributionSchema = z.object({
  contractId: z.string().uuid(),
  petId: z.string().uuid(),
  amount: z.number().positive(),
  contributionDate: z.coerce.date(),
  notes: z.string().optional(),
});

const historyQuerySchema = z.object({
  page: z.coerce.number().min(1).default(1),
  limit: z.coerce.number().min(1).max(100).default(20),
});

export class PointsController {
  confirmPayment = async (req: Request, res: Response) => {
    const data = paymentSchema.parse(req.body);
    const result = await pointsService.confirmPayment({ ...data, adminUserId: req.user!.id });
    res.status(201).json({ success: true, data: result });
  };

  registerContribution = async (req: Request, res: Response) => {
    const data = contributionSchema.parse(req.body);
    const result = await pointsService.registerContribution({ ...data, adminUserId: req.user!.id });
    res.status(201).json({ success: true, data: result });
  };

  getBalance = async (req: Request, res: Response) => {
    const balance = await pointsService.getBalance(req.params.petId);
    res.json({ success: true, data: balance });
  };

  getHistory = async (req: Request, res: Response) => {
    const params = historyQuerySchema.parse(req.query);
    const result = await pointsService.getHistory(req.params.petId, params);
    res.json({ success: true, ...result });
  };
}

export const pointsController = new PointsController();
