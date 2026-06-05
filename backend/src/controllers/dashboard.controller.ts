import { Request, Response } from 'express';
import { dashboardService } from '../services/dashboard.service';

export class DashboardController {
  getMetrics = async (_req: Request, res: Response) => {
    const metrics = await dashboardService.getMetrics();
    res.json({ success: true, data: metrics });
  };

  getRecentActivity = async (_req: Request, res: Response) => {
    const activity = await dashboardService.getRecentActivity();
    res.json({ success: true, data: activity });
  };
}

export const dashboardController = new DashboardController();
