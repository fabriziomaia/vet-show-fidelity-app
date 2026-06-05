import { prisma } from '../config/prisma';
import { ContractStatus, RedemptionStatus } from '@prisma/client';

export class DashboardService {
  async getMetrics() {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const endOfLastMonth = new Date(now.getFullYear(), now.getMonth(), 0);

    const [
      activeClients,
      totalPets,
      activeContracts,
      pendingRenewals,
      pendingRedemptions,
      pointsThisMonth,
      pointsLastMonth,
      revenueThisMonth,
      revenueLastMonth,
      totalPointsGenerated,
      totalPointsRedeemed,
    ] = await Promise.all([
      prisma.client.count({ where: { isActive: true } }),
      prisma.pet.count({ where: { isActive: true } }),
      prisma.contract.count({ where: { status: ContractStatus.ACTIVE } }),
      prisma.contract.count({ where: { status: ContractStatus.PENDING_RENEWAL } }),
      prisma.rewardRedemption.count({ where: { status: RedemptionStatus.PENDING } }),
      prisma.pointTransaction.aggregate({
        _sum: { points: true },
        where: { createdAt: { gte: startOfMonth }, points: { gt: 0 } },
      }),
      prisma.pointTransaction.aggregate({
        _sum: { points: true },
        where: { createdAt: { gte: startOfLastMonth, lte: endOfLastMonth }, points: { gt: 0 } },
      }),
      prisma.manualPayment.aggregate({
        _sum: { amount: true },
        where: { confirmedAt: { gte: startOfMonth } },
      }),
      prisma.manualPayment.aggregate({
        _sum: { amount: true },
        where: { confirmedAt: { gte: startOfLastMonth, lte: endOfLastMonth } },
      }),
      prisma.pointTransaction.aggregate({ _sum: { points: true }, where: { points: { gt: 0 } } }),
      prisma.pointTransaction.aggregate({ _sum: { points: true }, where: { points: { lt: 0 } } }),
    ]);

    // Reserve fund total
    const reserveTotal = await prisma.reserveFund.aggregate({ _sum: { totalReserve: true } });

    // Points trend (last 6 months)
    const months = Array.from({ length: 6 }, (_, i) => {
      const d = new Date(now.getFullYear(), now.getMonth() - (5 - i), 1);
      return { start: d, end: new Date(now.getFullYear(), now.getMonth() - (5 - i) + 1, 0), label: d.toLocaleString('pt-BR', { month: 'short', year: '2-digit' }) };
    });

    const pointsTrend = await Promise.all(
      months.map(async ({ start, end, label }) => {
        const result = await prisma.pointTransaction.aggregate({
          _sum: { points: true },
          where: { createdAt: { gte: start, lte: end }, points: { gt: 0 } },
        });
        return { month: label, points: result._sum.points ?? 0 };
      }),
    );

    // Revenue trend (last 6 months)
    const revenueTrend = await Promise.all(
      months.map(async ({ start, end, label }) => {
        const result = await prisma.manualPayment.aggregate({
          _sum: { amount: true },
          where: { confirmedAt: { gte: start, lte: end } },
        });
        return { month: label, revenue: Number(result._sum.amount ?? 0) };
      }),
    );

    // Contracts by status
    const contractsByStatus = await prisma.contract.groupBy({
      by: ['status'],
      _count: true,
    });

    // Top pets by points
    const topPets = await prisma.pet.findMany({
      take: 5,
      include: {
        client: { select: { name: true } },
        pointTransactions: { orderBy: { createdAt: 'desc' }, take: 1 },
      },
      where: { isActive: true },
    });

    return {
      overview: {
        activeClients,
        totalPets,
        activeContracts,
        pendingRenewals,
        pendingRedemptions,
        reserveTotal: reserveTotal._sum.totalReserve ?? 0,
        totalPointsGenerated: totalPointsGenerated._sum.points ?? 0,
        totalPointsRedeemed: Math.abs(totalPointsRedeemed._sum.points ?? 0),
      },
      thisMonth: {
        points: pointsThisMonth._sum.points ?? 0,
        revenue: Number(revenueThisMonth._sum.amount ?? 0),
      },
      lastMonth: {
        points: pointsLastMonth._sum.points ?? 0,
        revenue: Number(revenueLastMonth._sum.amount ?? 0),
      },
      charts: {
        pointsTrend,
        revenueTrend,
        contractsByStatus,
      },
    };
  }

  async getRecentActivity() {
    const [recentPayments, recentRedemptions, recentContracts] = await Promise.all([
      prisma.manualPayment.findMany({
        take: 5,
        orderBy: { confirmedAt: 'desc' },
        include: { pet: true, contract: { include: { client: { omit: { passwordHash: true } } } } },
      }),
      prisma.rewardRedemption.findMany({
        take: 5,
        orderBy: { requestedAt: 'desc' },
        include: { pet: { include: { client: { omit: { passwordHash: true } } } }, service: true },
      }),
      prisma.contract.findMany({
        take: 5,
        orderBy: { createdAt: 'desc' },
        include: { client: { omit: { passwordHash: true } }, pet: true, plan: true },
      }),
    ]);

    return { recentPayments, recentRedemptions, recentContracts };
  }
}

export const dashboardService = new DashboardService();
