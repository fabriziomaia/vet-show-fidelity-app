import { PrismaClient, AdminRole, ContractStatus, PetSpecies, PetSize, TransactionType, RedemptionStatus } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting seed...');

  // =============================================
  // ADMIN USERS
  // =============================================
  const adminPassword = await bcrypt.hash('Admin@123', 12);
  const attendantPassword = await bcrypt.hash('Attend@123', 12);

  const superAdmin = await prisma.adminUser.upsert({
    where: { email: 'admin@vetshow.com.br' },
    update: {},
    create: {
      name: 'Administrador Vet Show',
      email: 'admin@vetshow.com.br',
      passwordHash: adminPassword,
      role: AdminRole.SUPER_ADMIN,
      isActive: true,
    },
  });

  const manager = await prisma.adminUser.upsert({
    where: { email: 'gerente@vetshow.com.br' },
    update: {},
    create: {
      name: 'Ana Paula Gerente',
      email: 'gerente@vetshow.com.br',
      passwordHash: adminPassword,
      role: AdminRole.MANAGER,
      isActive: true,
    },
  });

  const attendant = await prisma.adminUser.upsert({
    where: { email: 'atendente@vetshow.com.br' },
    update: {},
    create: {
      name: 'Carlos Atendente',
      email: 'atendente@vetshow.com.br',
      passwordHash: attendantPassword,
      role: AdminRole.ATTENDANT,
      isActive: true,
    },
  });

  console.log('✅ Admin users created');

  // =============================================
  // PLANS
  // =============================================
  const plan = await prisma.plan.upsert({
    where: { id: '00000000-0000-0000-0000-000000000001' },
    update: {},
    create: {
      id: '00000000-0000-0000-0000-000000000001',
      name: 'Plano Fidelidade Vet Show',
      description: 'Plano oficial de fidelidade da Vet Show. Acumule pontos em cada pagamento e resgate em serviços.',
      monthlyFee: 89.90,
      annualFee: 999.00,
      pointsPerReal: 1,
      availablePercent: 0.80,
      reservePercent: 0.20,
      renewalBonusPercent: 0.05,
      loyaltyDiscount: 0.20,
      durationMonths: 12,
      isActive: true,
    },
  });

  console.log('✅ Plan created');

  // =============================================
  // SERVICE CATEGORIES
  // =============================================
  const catConsultas = await prisma.serviceCategory.upsert({
    where: { id: '00000000-0000-0000-0000-000000000010' },
    update: {},
    create: { id: '00000000-0000-0000-0000-000000000010', name: 'Consultas', description: 'Consultas clínicas e especializadas' },
  });

  const catExames = await prisma.serviceCategory.upsert({
    where: { id: '00000000-0000-0000-0000-000000000011' },
    update: {},
    create: { id: '00000000-0000-0000-0000-000000000011', name: 'Exames', description: 'Exames laboratoriais e de imagem' },
  });

  const catVacinas = await prisma.serviceCategory.upsert({
    where: { id: '00000000-0000-0000-0000-000000000012' },
    update: {},
    create: { id: '00000000-0000-0000-0000-000000000012', name: 'Vacinas', description: 'Vacinação e imunizações' },
  });

  const catCirurgias = await prisma.serviceCategory.upsert({
    where: { id: '00000000-0000-0000-0000-000000000013' },
    update: {},
    create: { id: '00000000-0000-0000-0000-000000000013', name: 'Cirurgias e Procedimentos', description: 'Procedimentos cirúrgicos e intervenções' },
  });

  const catInternacao = await prisma.serviceCategory.upsert({
    where: { id: '00000000-0000-0000-0000-000000000014' },
    update: {},
    create: { id: '00000000-0000-0000-0000-000000000014', name: 'Internação', description: 'Internação e cuidados intensivos' },
  });

  // =============================================
  // SERVICES
  // =============================================
  const services = [
    { id: '00000000-0000-0000-0001-000000000001', categoryId: catConsultas.id, name: 'Consulta Clínica Geral', basePrice: 150.00 },
    { id: '00000000-0000-0000-0001-000000000002', categoryId: catConsultas.id, name: 'Consulta Dermatológica', basePrice: 220.00 },
    { id: '00000000-0000-0000-0001-000000000003', categoryId: catConsultas.id, name: 'Consulta Ortopédica', basePrice: 250.00 },
    { id: '00000000-0000-0000-0001-000000000004', categoryId: catExames.id, name: 'Hemograma Completo', basePrice: 80.00 },
    { id: '00000000-0000-0000-0001-000000000005', categoryId: catExames.id, name: 'Raio-X', basePrice: 120.00 },
    { id: '00000000-0000-0000-0001-000000000006', categoryId: catExames.id, name: 'Ultrassom Abdominal', basePrice: 200.00 },
    { id: '00000000-0000-0000-0001-000000000007', categoryId: catVacinas.id, name: 'Vacina V8/V10', basePrice: 90.00 },
    { id: '00000000-0000-0000-0001-000000000008', categoryId: catVacinas.id, name: 'Vacina Antirrábica', basePrice: 70.00 },
    { id: '00000000-0000-0000-0001-000000000009', categoryId: catVacinas.id, name: 'Vacina Gripe Canina', basePrice: 85.00 },
    { id: '00000000-0000-0000-0001-000000000010', categoryId: catCirurgias.id, name: 'Castração Macho', basePrice: 600.00 },
    { id: '00000000-0000-0000-0001-000000000011', categoryId: catCirurgias.id, name: 'Castração Fêmea', basePrice: 800.00 },
    { id: '00000000-0000-0000-0001-000000000012', categoryId: catInternacao.id, name: 'Internação Clínica (diária)', basePrice: 250.00 },
  ];

  for (const svc of services) {
    await prisma.service.upsert({
      where: { id: svc.id },
      update: {},
      create: { ...svc, loyaltyEligible: true, pointRedemptionOk: true, isActive: true },
    });
  }

  console.log('✅ Service categories and services created');

  // =============================================
  // CLIENTS
  // =============================================
  const clientPassword = await bcrypt.hash('Cliente@123', 12);

  const client1 = await prisma.client.upsert({
    where: { email: 'joao.silva@email.com' },
    update: {},
    create: {
      name: 'João Carlos Silva',
      email: 'joao.silva@email.com',
      phone: '(11) 99999-1111',
      cpf: '123.456.789-01',
      passwordHash: clientPassword,
      address: { street: 'Rua das Flores, 123', neighborhood: 'Jardim América', city: 'São Paulo', state: 'SP', zip: '01310-100' },
      isActive: true,
    },
  });

  const client2 = await prisma.client.upsert({
    where: { email: 'maria.santos@email.com' },
    update: {},
    create: {
      name: 'Maria Aparecida Santos',
      email: 'maria.santos@email.com',
      phone: '(11) 99999-2222',
      cpf: '987.654.321-09',
      passwordHash: clientPassword,
      address: { street: 'Av. Paulista, 456', neighborhood: 'Bela Vista', city: 'São Paulo', state: 'SP', zip: '01310-200' },
      isActive: true,
    },
  });

  const client3 = await prisma.client.upsert({
    where: { email: 'pedro.oliveira@email.com' },
    update: {},
    create: {
      name: 'Pedro Henrique Oliveira',
      email: 'pedro.oliveira@email.com',
      phone: '(11) 99999-3333',
      cpf: '111.222.333-44',
      passwordHash: clientPassword,
      address: { street: 'Rua Augusta, 789', neighborhood: 'Consolação', city: 'São Paulo', state: 'SP', zip: '01305-100' },
      isActive: true,
    },
  });

  console.log('✅ Clients created');

  // =============================================
  // PETS
  // =============================================
  const thor = await prisma.pet.upsert({
    where: { id: '00000000-0000-0000-0002-000000000001' },
    update: {},
    create: {
      id: '00000000-0000-0000-0002-000000000001',
      clientId: client1.id,
      name: 'Thor',
      species: PetSpecies.DOG,
      breed: 'Golden Retriever',
      size: PetSize.LARGE,
      birthDate: new Date('2020-03-15'),
      weight: 32.5,
      isActive: true,
    },
  });

  const luna = await prisma.pet.upsert({
    where: { id: '00000000-0000-0000-0002-000000000002' },
    update: {},
    create: {
      id: '00000000-0000-0000-0002-000000000002',
      clientId: client1.id,
      name: 'Luna',
      species: PetSpecies.CAT,
      breed: 'Persa',
      size: PetSize.SMALL,
      birthDate: new Date('2021-07-20'),
      weight: 4.2,
      isActive: true,
    },
  });

  const mel = await prisma.pet.upsert({
    where: { id: '00000000-0000-0000-0002-000000000003' },
    update: {},
    create: {
      id: '00000000-0000-0000-0002-000000000003',
      clientId: client2.id,
      name: 'Mel',
      species: PetSpecies.DOG,
      breed: 'Shih Tzu',
      size: PetSize.MINI,
      birthDate: new Date('2019-11-05'),
      weight: 5.8,
      isActive: true,
    },
  });

  const simba = await prisma.pet.upsert({
    where: { id: '00000000-0000-0000-0002-000000000004' },
    update: {},
    create: {
      id: '00000000-0000-0000-0002-000000000004',
      clientId: client3.id,
      name: 'Simba',
      species: PetSpecies.CAT,
      breed: 'Maine Coon',
      size: PetSize.MEDIUM,
      birthDate: new Date('2022-01-10'),
      weight: 6.9,
      isActive: true,
    },
  });

  console.log('✅ Pets created');

  // =============================================
  // CONTRACTS
  // =============================================
  const now = new Date();
  const oneYearLater = new Date(now);
  oneYearLater.setFullYear(oneYearLater.getFullYear() + 1);

  const contractThor = await prisma.contract.upsert({
    where: { contractNumber: 'VET-2024-0001' },
    update: {},
    create: {
      clientId: client1.id,
      petId: thor.id,
      planId: plan.id,
      contractNumber: 'VET-2024-0001',
      status: ContractStatus.ACTIVE,
      startDate: new Date('2024-01-01'),
      endDate: new Date('2024-12-31'),
    },
  });

  const contractLuna = await prisma.contract.upsert({
    where: { contractNumber: 'VET-2024-0002' },
    update: {},
    create: {
      clientId: client1.id,
      petId: luna.id,
      planId: plan.id,
      contractNumber: 'VET-2024-0002',
      status: ContractStatus.ACTIVE,
      startDate: new Date('2024-02-01'),
      endDate: new Date('2025-01-31'),
    },
  });

  const contractMel = await prisma.contract.upsert({
    where: { contractNumber: 'VET-2024-0003' },
    update: {},
    create: {
      clientId: client2.id,
      petId: mel.id,
      planId: plan.id,
      contractNumber: 'VET-2024-0003',
      status: ContractStatus.ACTIVE,
      startDate: new Date('2024-03-01'),
      endDate: new Date('2025-02-28'),
    },
  });

  const contractSimba = await prisma.contract.upsert({
    where: { contractNumber: 'VET-2025-0001' },
    update: {},
    create: {
      clientId: client3.id,
      petId: simba.id,
      planId: plan.id,
      contractNumber: 'VET-2025-0001',
      status: ContractStatus.PENDING_RENEWAL,
      startDate: new Date('2024-06-01'),
      endDate: new Date('2025-05-31'),
    },
  });

  console.log('✅ Contracts created');

  // =============================================
  // RESERVE FUNDS
  // =============================================
  for (const pet of [thor, luna, mel, simba]) {
    await prisma.reserveFund.upsert({
      where: { petId: pet.id },
      update: {},
      create: { petId: pet.id, totalReserve: 0 },
    });
  }

  // =============================================
  // MANUAL PAYMENTS + POINT TRANSACTIONS
  // =============================================
  async function createPayment(
    contractId: string,
    petId: string,
    amount: number,
    paymentDate: Date,
    notes?: string,
  ) {
    const pointsGenerated = Math.floor(amount);
    const pointsAvailable = Math.floor(pointsGenerated * 0.8);
    const pointsReserve = pointsGenerated - pointsAvailable;

    // Get current balances
    const lastTx = await prisma.pointTransaction.findFirst({
      where: { petId },
      orderBy: { createdAt: 'desc' },
    });
    const currentBalance = lastTx?.balanceAfter ?? 0;

    await prisma.manualPayment.create({
      data: {
        contractId,
        petId,
        adminUserId: attendant.id,
        amount,
        pointsGenerated,
        pointsAvailable,
        pointsReserve,
        paymentDate,
        notes,
      },
    });

    await prisma.pointTransaction.create({
      data: {
        petId,
        type: TransactionType.CREDIT_PAYMENT,
        points: pointsAvailable,
        balanceBefore: currentBalance,
        balanceAfter: currentBalance + pointsAvailable,
        description: `Pagamento de R$ ${amount.toFixed(2)} confirmado`,
      },
    });

    // Update reserve fund
    await prisma.reserveFund.update({
      where: { petId },
      data: { totalReserve: { increment: pointsReserve } },
    });
  }

  // Payments for Thor
  await createPayment(contractThor.id, thor.id, 999.00, new Date('2024-01-10'), 'Mensalidade Janeiro/2024');
  await createPayment(contractThor.id, thor.id, 150.00, new Date('2024-02-15'), 'Consulta + vacinas');
  await createPayment(contractThor.id, thor.id, 350.00, new Date('2024-03-20'), 'Exames laboratoriais');
  await createPayment(contractThor.id, thor.id, 600.00, new Date('2024-04-05'), 'Cirurgia de castração');
  await createPayment(contractThor.id, thor.id, 200.00, new Date('2024-05-12'), 'Consulta dermatológica');

  // Payments for Luna
  await createPayment(contractLuna.id, luna.id, 999.00, new Date('2024-02-08'), 'Mensalidade Fevereiro/2024');
  await createPayment(contractLuna.id, luna.id, 220.00, new Date('2024-03-10'), 'Consulta + exames');

  // Payments for Mel
  await createPayment(contractMel.id, mel.id, 999.00, new Date('2024-03-05'), 'Adesão ao plano');
  await createPayment(contractMel.id, mel.id, 500.00, new Date('2024-04-18'), 'Aporte extra — procedimentos');

  // Payments for Simba
  await createPayment(contractSimba.id, simba.id, 999.00, new Date('2024-06-02'), 'Adesão ao plano');

  console.log('✅ Payments and point transactions created');

  // =============================================
  // REWARD REDEMPTION
  // =============================================
  const thorLastTx = await prisma.pointTransaction.findFirst({
    where: { petId: thor.id },
    orderBy: { createdAt: 'desc' },
  });

  if (thorLastTx && thorLastTx.balanceAfter >= 200) {
    const svc = await prisma.service.findFirst({ where: { name: 'Consulta Clínica Geral' } });
    if (svc) {
      await prisma.rewardRedemption.create({
        data: {
          petId: thor.id,
          serviceId: svc.id,
          pointsUsed: 150,
          status: RedemptionStatus.COMPLETED,
          reviewedById: manager.id,
          reviewedAt: new Date('2024-05-20'),
          completedAt: new Date('2024-05-21'),
          notes: 'Resgate para consulta de retorno',
          adminNotes: 'Aprovado e executado com sucesso.',
        },
      });
    }
  }

  console.log('✅ Redemptions created');

  // =============================================
  // NOTIFICATIONS
  // =============================================
  await prisma.notification.createMany({
    data: [
      {
        clientId: client1.id,
        type: 'WELCOME',
        title: 'Bem-vindo ao Vet Show Fidelidade! 🐾',
        body: 'Seu cadastro foi realizado com sucesso. Comece a acumular pontos agora mesmo!',
      },
      {
        clientId: client1.id,
        type: 'POINTS_ADDED',
        title: 'Pontos creditados!',
        body: 'Seu pagamento foi confirmado. 799 pontos foram adicionados ao saldo do Thor.',
      },
      {
        clientId: client2.id,
        type: 'WELCOME',
        title: 'Bem-vinda ao Vet Show Fidelidade! 🐾',
        body: 'Seja bem-vinda Maria! Sua Mel já está cadastrada no programa.',
      },
      {
        clientId: client3.id,
        type: 'CONTRACT_EXPIRING',
        title: 'Seu contrato está vencendo!',
        body: 'O contrato do Simba vence em breve. Renove para não perder seus benefícios.',
      },
    ],
  });

  console.log('✅ Notifications created');

  console.log('\n🎉 Seed completed successfully!');
  console.log('\n📋 Credentials:');
  console.log('  Admin:     admin@vetshow.com.br / Admin@123');
  console.log('  Manager:   gerente@vetshow.com.br / Admin@123');
  console.log('  Attendant: atendente@vetshow.com.br / Attend@123');
  console.log('  Client:    joao.silva@email.com / Cliente@123');
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
