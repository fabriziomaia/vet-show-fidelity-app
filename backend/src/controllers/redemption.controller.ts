import { Request, Response } from 'express';
import { z } from 'zod';
import { redemptionService } from '../services/redemption.service';
import { RedemptionStatus } from '@prisma/client';

const requestSchema = z.object({
  petId: z.string().uuid(),
  serviceId: z.string().uuid(),
  pointsUsed: z.number().int().positive(),
  notes: z.string().optional(),
});

const reviewSchema = z.object({
  action: z.enum(['APPROVE', 'REJECT']),
  adminNotes: z.string().optional(),
});

const querySchema = z.object({
  page: z.coerce.number().min(1).default(1),
  limit: z.coerce.number().min(1).max(100).default(20),
  status: z.nativeEnum(RedemptionStatus).optional(),
});

export class RedemptionController {
  findAll = async (req: Request, res: Response) => {
    const params = querySchema.parse(req.query);
    const result = await redemptionService.findAll(params);
    res.json({ success: true, ...result });
  };

  request = async (req: Request, res: Response) => {
    const data = requestSchema.parse(req.body);
    const redemption = await redemptionService.request(data);
    res.status(201).json({ success: true, data: redemption });
  };

  review = async (req: Request, res: Response) => {
    const { action, adminNotes } = reviewSchema.parse(req.body);
    const result = await redemptionService.review(req.params.id, action, req.user!.id, adminNotes);
    res.json({ success: true, data: result });
  };

  complete = async (req: Request, res: Response) => {
    const result = await redemptionService.complete(req.params.id, req.user!.id);
    res.json({ success: true, data: result });
  };
}

export const redemptionController = new RedemptionController();
