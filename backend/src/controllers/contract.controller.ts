import { Request, Response } from 'express';
import { z } from 'zod';
import { contractService } from '../services/contract.service';
import { ContractStatus } from '@prisma/client';

const createSchema = z.object({
  clientId: z.string().uuid(),
  petId: z.string().uuid(),
  planId: z.string().uuid(),
  startDate: z.coerce.date(),
  notes: z.string().optional(),
});

const querySchema = z.object({
  page: z.coerce.number().min(1).default(1),
  limit: z.coerce.number().min(1).max(100).default(20),
  status: z.nativeEnum(ContractStatus).optional(),
  search: z.string().optional(),
});

export class ContractController {
  findAll = async (req: Request, res: Response) => {
    const params = querySchema.parse(req.query);
    const result = await contractService.findAll(params);
    res.json({ success: true, ...result });
  };

  findById = async (req: Request, res: Response) => {
    const contract = await contractService.findById(req.params.id);
    res.json({ success: true, data: contract });
  };

  create = async (req: Request, res: Response) => {
    const data = createSchema.parse(req.body);
    const contract = await contractService.create(data);
    res.status(201).json({ success: true, data: contract });
  };

  renew = async (req: Request, res: Response) => {
    const contract = await contractService.renew(req.params.id, req.user!.id);
    res.json({ success: true, data: contract });
  };

  cancel = async (req: Request, res: Response) => {
    const { reason } = z.object({ reason: z.string().optional() }).parse(req.body);
    await contractService.cancel(req.params.id, reason);
    res.json({ success: true, message: 'Contract cancelled' });
  };
}

export const contractController = new ContractController();
