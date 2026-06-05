import { prisma } from '../config/prisma';
import { TransactionType } from '@prisma/client';
import { calculatePointsFromAmount, calculateRenewalBonus } from '../utils/points';
import { NotFoundError, AppError } from '../utils/AppError';

export class PointsService {
  /**
   * Confirm a manual payment and generate points
   */
  async confirmPayment(data: {
    contractId: string;
    petId: string;
    adminUserId: string;
    amount: number;
    paymentDate: Date;
    referenceMonth?: string;
    notes?: string;
  }) {
    const contract = await prisma.contract.findUnique({
      where: { id: data.contractId },
      include: { plan: true },
    });
    if (!contract) throw new NotFoundError('Contract');
    if (contract.status !== 'ACTIVE') throw new AppError('Contract is not active', 400);

    const { totalPoints, availablePoints, reservePoints } = calculatePointsFromAmount(
      data.amount,
      Number(contract.plan.availablePercent),
      Number(contract.plan.reservePercent),
    );

    return prisma.$transaction(async (tx) => {
      // Get current balance
      const lastTx = await tx.pointTransaction.findFirst({
        where: { petId: data.petId },
        orderBy: { createdAt: 'desc' },
      });
      const balanceBefore = lastTx?.balanceAfter ?? 0;

      // Create payment record
      const payment = await tx.manualPayment.create({
        data: {
          contractId: data.contractId,
          petId: data.petId,
          adminUserId: data.adminUserId,
          amount: data.amount,
          pointsGenerated: totalPoints,
          pointsAvailable: availablePoints,
          pointsReserve: reservePoints,
          paymentDate: data.paymentDate,
          referenceMonth: data.referenceMonth,
          notes: data.notes,
        },
      });

      // Create point transaction (available portion)
      const transaction = await tx.pointTransaction.create({
        data: {
          petId: data.petId,
          type: TransactionType.CREDIT_PAYMENT,
          points: availablePoints,
          balanceBefore,
          balanceAfter: balanceBefore + availablePoints,
          description: `Pagamento de R$ ${data.amount.toFixed(2)} confirmado`,
          referenceId: payment.id,
          referenceType: 'ManualPayment',
        },
      });

      // Update reserve fund
      await tx.reserveFund.upsert({
        where: { petId: data.petId },
        update: { totalReserve: { increment: reservePoints } },
        create: { petId: data.petId, totalReserve: reservePoints },
      });

      // Notify client
      const pet = await tx.pet.findUnique({ where: { id: data.petId }, include: { client: true } });
      if (pet) {
        await tx.notification.create({
          data: {
            clientId: pet.clientId,
            type: 'POINTS_ADDED',
            title: 'Pontos creditados! 🐾',
            body: `${availablePoints} pontos foram adicionados ao saldo de ${pet.name}.`,
            data: { petId: data.petId, points: availablePoints, payment: data.amount },
          },
        });
      }

      return { payment, transaction, pointsGenerated: totalPoints, availablePoints, reservePoints };
    });
  }

  /**
   * Register extra contribution and generate points
   */
  async registerContribution(data: {
    contractId: string;
    petId: string;
    adminUserId: string;
    amount: number;
    contributionDate: Date;
    notes?: string;
  }) {
    const contract = await prisma.contract.findUnique({
      where: { id: data.contractId },
      include: { plan: true },
    });
    if (!contract) throw new NotFoundError('Contract');

    const { totalPoints, availablePoints, reservePoints } = calculatePointsFromAmount(
      data.amount,
      Number(contract.plan.availablePercent),
      Number(contract.plan.reservePercent),
    );

    return prisma.$transaction(async (tx) => {
      const lastTx = await tx.pointTransaction.findFirst({
        where: { petId: data.petId },
        orderBy: { createdAt: 'desc' },
      });
      const balanceBefore = lastTx?.balanceAfter ?? 0;

      const contribution = await tx.extraContribution.create({
        data: {
          contractId: data.contractId,
          petId: data.petId,
          adminUserId: data.adminUserId,
          amount: data.amount,
          pointsGenerated: totalPoints,
          pointsAvailable: availablePoints,
          pointsReserve: reservePoints,
          contributionDate: data.contributionDate,
          notes: data.notes,
        },
      });

      const transaction = await tx.pointTransaction.create({
        data: {
          petId: data.petId,
          type: TransactionType.CREDIT_CONTRIBUTION,
          points: availablePoints,
          balanceBefore,
          balanceAfter: balanceBefore + availablePoints,
          description: `Aporte extra de R$ ${data.amount.toFixed(2)}`,
          referenceId: contribution.id,
          referenceType: 'ExtraContribution',
        },
      });

      await tx.reserveFund.upsert({
        where: { petId: data.petId },
        update: { totalReserve: { increment: reservePoints } },
        create: { petId: data.petId, totalReserve: reservePoints },
      });

      return { contribution, transaction, totalPoints, availablePoints, reservePoints };
    });
  }

  /**
   * Apply renewal bonus (5% of reserve fund)
   */
  async applyRenewalBonus(petId: string) {
    const fund = await prisma.reserveFund.findUnique({ where: { petId } });
    if (!fund) throw new NotFoundError('Reserve fund');

    const bonus = calculateRenewalBonus(fund.totalReserve);
    if (bonus === 0) return { bonus: 0, message: 'No bonus to apply' };

    return prisma.$transaction(async (tx) => {
      const lastTx = await tx.pointTransaction.findFirst({
        where: { petId },
        orderBy: { createdAt: 'desc' },
      });
      const balanceBefore = lastTx?.balanceAfter ?? 0;

      const transaction = await tx.pointTransaction.create({
        data: {
          petId,
          type: TransactionType.CREDIT_RENEWAL_BONUS,
          points: bonus,
          balanceBefore,
          balanceAfter: balanceBefore + bonus,
          description: `Bônus de renovação (5% sobre ${fund.totalReserve} pontos do fundo)`,
          referenceType: 'ReserveFund',
        },
      });

      await tx.reserveFund.update({
        where: { petId },
        data: { lastBonusAt: new Date(), lastBonusPoints: bonus },
      });

      return { bonus, transaction };
    });
  }

  /**
   * Get current available balance for a pet
   */
  async getBalance(petId: string) {
    const lastTx = await prisma.pointTransaction.findFirst({
      where: { petId },
      orderBy: { createdAt: 'desc' },
    });
    const fund = await prisma.reserveFund.findUnique({ where: { petId } });

    return {
      available: lastTx?.balanceAfter ?? 0,
      reserve: fund?.totalReserve ?? 0,
      total: (lastTx?.balanceAfter ?? 0) + (fund?.totalReserve ?? 0),
    };
  }

  /**
   * Get transaction history for a pet
   */
  async getHistory(petId: string, params: { page: number; limit: number }) {
    const { page, limit } = params;
    const skip = (page - 1) * limit;

    const [data, total] = await Promise.all([
      prisma.pointTransaction.findMany({
        where: { petId },
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      prisma.pointTransaction.count({ where: { petId } }),
    ]);

    return { data, meta: { page, limit, total, totalPages: Math.ceil(total / limit) } };
  }
}

export const pointsService = new PointsService();
