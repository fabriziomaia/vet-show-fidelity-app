import { prisma } from '../config/prisma';
import { RedemptionStatus, TransactionType } from '@prisma/client';
import { NotFoundError, AppError } from '../utils/AppError';

export class RedemptionService {
  async findAll(params: { page: number; limit: number; status?: RedemptionStatus }) {
    const { page, limit, status } = params;
    const skip = (page - 1) * limit;
    const where = status ? { status } : {};

    const [data, total] = await Promise.all([
      prisma.rewardRedemption.findMany({
        where,
        skip,
        take: limit,
        orderBy: { requestedAt: 'desc' },
        include: { pet: { include: { client: { omit: { passwordHash: true } } } }, service: { include: { category: true } }, reviewedBy: true },
      }),
      prisma.rewardRedemption.count({ where }),
    ]);

    return { data, meta: { page, limit, total, totalPages: Math.ceil(total / limit) } };
  }

  async request(data: { petId: string; serviceId: string; pointsUsed: number; notes?: string }) {
    const service = await prisma.service.findUnique({ where: { id: data.serviceId } });
    if (!service || !service.isActive) throw new NotFoundError('Service');
    if (!service.pointRedemptionOk) throw new AppError('Service is not eligible for point redemption', 400);

    // Check available balance
    const lastTx = await prisma.pointTransaction.findFirst({
      where: { petId: data.petId },
      orderBy: { createdAt: 'desc' },
    });
    const balance = lastTx?.balanceAfter ?? 0;
    if (balance < data.pointsUsed) throw new AppError('Insufficient points balance', 400);

    // Check active contract
    const contract = await prisma.contract.findFirst({
      where: { petId: data.petId, status: 'ACTIVE' },
    });
    if (!contract) throw new AppError('No active contract for this pet', 400);

    return prisma.rewardRedemption.create({
      data: {
        petId: data.petId,
        serviceId: data.serviceId,
        pointsUsed: data.pointsUsed,
        status: RedemptionStatus.PENDING,
        notes: data.notes,
      },
      include: { pet: true, service: true },
    });
  }

  async review(id: string, action: 'APPROVE' | 'REJECT', adminUserId: string, adminNotes?: string) {
    const redemption = await prisma.rewardRedemption.findUnique({
      where: { id },
      include: { pet: true },
    });
    if (!redemption) throw new NotFoundError('Redemption');
    if (redemption.status !== RedemptionStatus.PENDING) {
      throw new AppError('Redemption is not pending', 400);
    }

    if (action === 'APPROVE') {
      return prisma.$transaction(async (tx) => {
        // Deduct points
        const lastTx = await tx.pointTransaction.findFirst({
          where: { petId: redemption.petId },
          orderBy: { createdAt: 'desc' },
        });
        const balanceBefore = lastTx?.balanceAfter ?? 0;
        if (balanceBefore < redemption.pointsUsed) {
          throw new AppError('Insufficient points at time of approval', 400);
        }

        await tx.pointTransaction.create({
          data: {
            petId: redemption.petId,
            type: TransactionType.DEBIT_REDEMPTION,
            points: -redemption.pointsUsed,
            balanceBefore,
            balanceAfter: balanceBefore - redemption.pointsUsed,
            description: `Resgate aprovado — ${redemption.pointsUsed} pontos`,
            referenceId: redemption.id,
            referenceType: 'RewardRedemption',
          },
        });

        const updated = await tx.rewardRedemption.update({
          where: { id },
          data: {
            status: RedemptionStatus.APPROVED,
            reviewedAt: new Date(),
            reviewedById: adminUserId,
            adminNotes,
          },
          include: { pet: true, service: true },
        });

        await tx.notification.create({
          data: {
            clientId: redemption.pet.clientId,
            type: 'REDEMPTION_APPROVED',
            title: 'Resgate aprovado! ✅',
            body: `Seu resgate de ${redemption.pointsUsed} pontos foi aprovado.`,
          },
        });

        return updated;
      });
    }

    // REJECT
    const updated = await prisma.rewardRedemption.update({
      where: { id },
      data: {
        status: RedemptionStatus.REJECTED,
        reviewedAt: new Date(),
        reviewedById: adminUserId,
        adminNotes,
      },
    });

    await prisma.notification.create({
      data: {
        clientId: redemption.pet.clientId,
        type: 'REDEMPTION_REJECTED',
        title: 'Resgate recusado',
        body: adminNotes ?? 'Seu resgate foi recusado. Entre em contato com a clínica.',
      },
    });

    return updated;
  }

  async complete(id: string, adminUserId: string) {
    const redemption = await prisma.rewardRedemption.findUnique({ where: { id } });
    if (!redemption) throw new NotFoundError('Redemption');
    if (redemption.status !== RedemptionStatus.APPROVED) {
      throw new AppError('Redemption must be approved before completing', 400);
    }

    return prisma.rewardRedemption.update({
      where: { id },
      data: { status: RedemptionStatus.COMPLETED, completedAt: new Date(), reviewedById: adminUserId },
    });
  }
}

export const redemptionService = new RedemptionService();
