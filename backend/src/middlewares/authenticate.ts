import { Request, Response, NextFunction } from 'express';
import { verifyAccessToken } from '../utils/jwt';
import { UnauthorizedError, ForbiddenError } from '../utils/AppError';
import { AdminRole } from '@prisma/client';

export function authenticate(req: Request, _res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith('Bearer ')) {
    throw new UnauthorizedError('Missing or invalid Authorization header');
  }

  const token = authHeader.slice(7);
  try {
    const payload = verifyAccessToken(token);
    req.user = {
      id: payload.sub,
      email: payload.email,
      role: payload.role as AdminRole | 'CLIENT',
      type: payload.type,
    };
    next();
  } catch {
    throw new UnauthorizedError('Invalid or expired token');
  }
}

export function requireAdmin(req: Request, _res: Response, next: NextFunction): void {
  if (!req.user || req.user.type !== 'ADMIN') {
    throw new ForbiddenError('Admin access required');
  }
  next();
}

export function requireSuperAdmin(req: Request, _res: Response, next: NextFunction): void {
  if (!req.user || req.user.role !== AdminRole.SUPER_ADMIN) {
    throw new ForbiddenError('Super admin access required');
  }
  next();
}

export function requireManagerOrAbove(req: Request, _res: Response, next: NextFunction): void {
  const allowedRoles: string[] = [AdminRole.SUPER_ADMIN, AdminRole.MANAGER];
  if (!req.user || !allowedRoles.includes(req.user.role)) {
    throw new ForbiddenError('Manager or above access required');
  }
  next();
}
