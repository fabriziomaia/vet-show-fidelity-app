import { Request, Response, NextFunction } from 'express';
import { prisma } from '../config/prisma';
import { AuditAction } from '@prisma/client';

interface AuditOptions {
  action: AuditAction;
  entity: string;
  getEntityId?: (req: Request, res: Response) => string;
}

export function auditLog(options: AuditOptions) {
  return async (req: Request, res: Response, next: NextFunction) => {
    const originalJson = res.json.bind(res);

    res.json = function (body: any) {
      if (res.statusCode < 400 && req.user) {
        const entityId =
          options.getEntityId?.(req, res) ??
          req.params.id ??
          body?.data?.id ??
          'unknown';

        prisma.auditLog
          .create({
            data: {
              action: options.action,
              entity: options.entity,
              entityId,
              adminUserId: req.user.type === 'ADMIN' ? req.user.id : undefined,
              clientId: req.user.type === 'CLIENT' ? req.user.id : undefined,
              newData: body?.data ?? null,
              ipAddress: req.ip,
              userAgent: req.headers['user-agent'],
            },
          })
          .catch(() => {
            // Non-blocking — audit failure should not break the request
          });
      }

      return originalJson(body);
    };

    next();
  };
}
