import { Request, Response } from 'express';
import { z } from 'zod';
import { clientService } from '../services/client.service';

const createSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  phone: z.string().min(10),
  cpf: z.string().regex(/^\d{3}\.\d{3}\.\d{3}-\d{2}$/, 'CPF inválido'),
  password: z.string().min(8),
  address: z.record(z.string()).optional(),
});

const updateSchema = z.object({
  name: z.string().min(2).optional(),
  phone: z.string().min(10).optional(),
  address: z.record(z.string()).optional(),
});

const querySchema = z.object({
  page: z.coerce.number().min(1).default(1),
  limit: z.coerce.number().min(1).max(100).default(20),
  search: z.string().optional(),
});

export class ClientController {
  findAll = async (req: Request, res: Response) => {
    const params = querySchema.parse(req.query);
    const result = await clientService.findAll(params);
    res.json({ success: true, ...result });
  };

  findById = async (req: Request, res: Response) => {
    const client = await clientService.findById(req.params.id);
    res.json({ success: true, data: client });
  };

  create = async (req: Request, res: Response) => {
    const dto = createSchema.parse(req.body);
    const client = await clientService.create(dto);
    res.status(201).json({ success: true, data: client });
  };

  update = async (req: Request, res: Response) => {
    const dto = updateSchema.parse(req.body);
    const client = await clientService.update(req.params.id, dto);
    res.json({ success: true, data: client });
  };

  deactivate = async (req: Request, res: Response) => {
    await clientService.deactivate(req.params.id);
    res.json({ success: true, message: 'Client deactivated' });
  };

  myProfile = async (req: Request, res: Response) => {
    const profile = await clientService.getMyProfile(req.user!.id);
    res.json({ success: true, data: profile });
  };
}

export const clientController = new ClientController();
