import { prisma } from '../config/prisma';
import { ContractStatus } from '@prisma/client';
import { generateContractNumber } from '../utils/points';
import { NotFoundError, AppError } from '../utils/AppError';
import { pointsService } from './points.service';

export class ContractService {
  async findAll(params: { page: number; limit: number; status?: ContractStatus; search?: string }) {
    const { page, limit, status, search } = params;
    const skip = (page - 1) * limit;

    const where: any = {};
    if (status) where.status = status;
    if (search) {
      where.OR = [
        { contractNumber: { contains: search, mode: 'insensitive' } },
        { client: { name: { contains: search, mode: 'insensitive' } } },
        { pet: { name: { contains: search, mode: 'insensitive' } } },
      ];
    }

    const [data, total] = await Promise.all([
      prisma.contract.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: { client: { omit: { passwordHash: true } }, pet: true, plan: true },
      }),
      prisma.contract.count({ where }),
    ]);

    return { data, meta: { page, limit, total, totalPages: Math.ceil(total / limit) } };
  }

  async findById(id: string) {
    const contract = await prisma.contract.findUnique({
      where: { id },
      include: {
        client: { omit: { passwordHash: true } },
        pet: { include: { reserveFund: true } },
        plan: true,
        manualPayments: { orderBy: { paymentDate: 'desc' }, take: 10 },
        extraContributions: { orderBy: { contributionDate: 'desc' }, take: 10 },
      },
    });
    if (!contract) throw new NotFoundError('Contract');
    return contract;
  }

  async create(data: {
    clientId: string;
    petId: string;
    planId: string;
    startDate: Date;
    notes?: string;
  }) {
    const plan = await prisma.plan.findUnique({ where: { id: data.planId } });
    if (!plan) throw new NotFoundError('Plan');

    const endDate = new Date(data.startDate);
    endDate.setMonth(endDate.getMonth() + plan.durationMonths);

    // Ensure reserve fund exists for this pet
    await prisma.reserveFund.upsert({
      where: { petId: data.petId },
      update: {},
      create: { petId: data.petId, totalReserve: 0 },
    });

    const contract = await prisma.contract.create({
      data: {
        ...data,
        contractNumber: generateContractNumber(),
        endDate,
        status: ContractStatus.ACTIVE,
      },
      include: { client: { omit: { passwordHash: true } }, pet: true, plan: true },
    });

    return contract;
  }

  async renew(id: string, adminUserId: string) {
    const contract = await this.findById(id);
    if (!['ACTIVE', 'EXPIRED', 'PENDING_RENEWAL'].includes(contract.status)) {
      throw new AppError('Cannot renew contract with current status', 400);
    }

    const startDate = new Date();
    const endDate = new Date(startDate);
    endDate.setMonth(endDate.getMonth() + contract.plan.durationMonths);

    return prisma.$transaction(async (tx) => {
      // Close old contract
      await tx.contract.update({
        where: { id },
        data: { status: ContractStatus.EXPIRED },
      });

      // Create new contract
      const renewed = await tx.contract.create({
        data: {
          clientId: contract.clientId,
          petId: contract.petId,
          planId: contract.planId,
          contractNumber: generateContractNumber(),
          status: ContractStatus.ACTIVE,
          startDate,
          endDate,
          renewedAt: new Date(),
          renewedFromId: id,
        },
        include: { client: { omit: { passwordHash: true } }, pet: true, plan: true },
      });

      // Apply renewal bonus
      await pointsService.applyRenewalBonus(contract.petId);

      // Notify client
      await tx.notification.create({
        data: {
          clientId: contract.clientId,
          type: 'CONTRACT_RENEWED',
          title: 'Contrato renovado! 🎉',
          body: `O contrato de ${contract.pet.name} foi renovado com sucesso até ${endDate.toLocaleDateString('pt-BR')}.`,
        },
      });

      return renewed;
    });
  }

  async cancel(id: string, reason?: string) {
    const contract = await this.findById(id);
    if (contract.status === ContractStatus.CANCELLED) {
      throw new AppError('Contract is already cancelled', 400);
    }

    return prisma.contract.update({
      where: { id },
      data: { status: ContractStatus.CANCELLED, notes: reason },
    });
  }

  async checkAndUpdateExpired() {
    const now = new Date();
    const result = await prisma.contract.updateMany({
      where: { status: ContractStatus.ACTIVE, endDate: { lt: now } },
      data: { status: ContractStatus.EXPIRED },
    });
    return { updated: result.count };
  }
}

export const contractService = new ContractService();
