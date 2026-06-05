import bcrypt from 'bcryptjs';
import { prisma } from '../config/prisma';
import { env } from '../config/env';
import { NotFoundError, ConflictError } from '../utils/AppError';

export interface CreateClientDTO {
  name: string;
  email: string;
  phone: string;
  cpf: string;
  password: string;
  address?: Record<string, string>;
}

export interface UpdateClientDTO {
  name?: string;
  phone?: string;
  address?: Record<string, string>;
}

export class ClientService {
  async findAll(params: { page: number; limit: number; search?: string }) {
    const { page, limit, search } = params;
    const skip = (page - 1) * limit;

    const where = search
      ? {
          OR: [
            { name: { contains: search, mode: 'insensitive' as const } },
            { email: { contains: search, mode: 'insensitive' as const } },
            { cpf: { contains: search } },
            { phone: { contains: search } },
          ],
        }
      : {};

    const [data, total] = await Promise.all([
      prisma.client.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: { pets: { where: { isActive: true }, select: { id: true, name: true, species: true } } },
        omit: { passwordHash: true },
      }),
      prisma.client.count({ where }),
    ]);

    return { data, meta: { page, limit, total, totalPages: Math.ceil(total / limit) } };
  }

  async findById(id: string) {
    const client = await prisma.client.findUnique({
      where: { id },
      include: {
        pets: { where: { isActive: true }, include: { reserveFund: true } },
        contracts: { include: { plan: true, pet: true }, orderBy: { createdAt: 'desc' } },
      },
      omit: { passwordHash: true },
    });
    if (!client) throw new NotFoundError('Client');
    return client;
  }

  async create(dto: CreateClientDTO) {
    const exists = await prisma.client.findFirst({
      where: { OR: [{ email: dto.email }, { cpf: dto.cpf }] },
    });
    if (exists) throw new ConflictError('Email or CPF already registered');

    const passwordHash = await bcrypt.hash(dto.password, env.BCRYPT_ROUNDS);
    const client = await prisma.client.create({
      data: { ...dto, password: undefined, passwordHash },
      omit: { passwordHash: true },
    });

    return client;
  }

  async update(id: string, dto: UpdateClientDTO) {
    await this.findById(id);
    return prisma.client.update({
      where: { id },
      data: dto,
      omit: { passwordHash: true },
    });
  }

  async deactivate(id: string) {
    await this.findById(id);
    return prisma.client.update({
      where: { id },
      data: { isActive: false },
      omit: { passwordHash: true },
    });
  }

  async getMyProfile(clientId: string) {
    const client = await prisma.client.findUnique({
      where: { id: clientId },
      include: {
        pets: {
          where: { isActive: true },
          include: {
            reserveFund: true,
            contracts: {
              where: { status: 'ACTIVE' },
              include: { plan: true },
            },
          },
        },
      },
      omit: { passwordHash: true },
    });
    if (!client) throw new NotFoundError('Client');
    return client;
  }
}

export const clientService = new ClientService();
