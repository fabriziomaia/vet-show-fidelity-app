import { Request, Response } from 'express';
import { z } from 'zod';
import { authService } from '../services/auth.service';

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

const refreshSchema = z.object({
  refreshToken: z.string().min(1),
});

export class AuthController {
  adminLogin = async (req: Request, res: Response) => {
    const { email, password } = loginSchema.parse(req.body);
    const result = await authService.adminLogin(email, password);
    res.json({ success: true, data: result });
  };

  clientLogin = async (req: Request, res: Response) => {
    const { email, password } = loginSchema.parse(req.body);
    const result = await authService.clientLogin(email, password);
    res.json({ success: true, data: result });
  };

  refresh = async (req: Request, res: Response) => {
    const { refreshToken } = refreshSchema.parse(req.body);
    const result = await authService.refresh(refreshToken);
    res.json({ success: true, data: result });
  };

  me = async (req: Request, res: Response) => {
    res.json({ success: true, data: req.user });
  };
}

export const authController = new AuthController();
