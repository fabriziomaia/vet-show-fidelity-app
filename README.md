# 🐾 Vet Show Fidelidade

Sistema completo de programa de fidelidade para a Vet Show Clínica Veterinária.

![Stack](https://img.shields.io/badge/Next.js-15-black?style=flat-square&logo=next.js)
![Stack](https://img.shields.io/badge/React_Native-Expo-blue?style=flat-square&logo=expo)
![Stack](https://img.shields.io/badge/Node.js-Express-green?style=flat-square&logo=node.js)
![Stack](https://img.shields.io/badge/PostgreSQL-Prisma-blueviolet?style=flat-square&logo=postgresql)
![Stack](https://img.shields.io/badge/TypeScript-5.5-blue?style=flat-square&logo=typescript)

---

## 📋 Visão Geral

O **Vet Show Fidelidade** é um ecossistema completo composto por:

| Componente | Tecnologia | Porta |
|-----------|-----------|-------|
| Backend API | Node.js + Express + TypeScript | 3001 |
| Painel Admin | Next.js 15 + TailwindCSS | 3000 |
| App Mobile | Expo + React Native | 8081 |
| Banco de Dados | PostgreSQL 16 | 5432 |

---

## 🏗️ Arquitetura do Projeto

```
vet-show-fidelidade/
├── backend/                    # API REST Node.js + Express
│   ├── src/
│   │   ├── config/             # env, prisma, logger
│   │   ├── controllers/        # Request handlers
│   │   ├── services/           # Regras de negócio
│   │   ├── middlewares/        # auth, errorHandler, audit
│   │   ├── routes/             # Definição de rotas
│   │   └── utils/              # AppError, jwt, points
│   └── prisma/
│       ├── schema.prisma       # Modelagem completa
│       └── seed.ts             # Dados iniciais de teste
├── admin/                      # Painel Next.js 15
│   └── src/
│       ├── app/                # App Router (pages)
│       ├── components/         # Layout, UI, Charts
│       ├── stores/             # Zustand (auth)
│       └── lib/                # api client, utils
├── mobile/                     # App Expo + React Native
│   └── src/
│       ├── app/                # Expo Router (screens)
│       ├── components/         # Componentes reutilizáveis
│       ├── stores/             # Zustand (auth)
│       ├── services/           # API client mobile
│       └── constants/          # Theme, cores
├── docs/                       # Documentação adicional
├── scripts/                    # Setup e utilitários
├── docker-compose.yml
├── .env.example
└── package.json                # Workspace raiz
```

---

## ⚡ Início Rápido

### Pré-requisitos

- Node.js 20+
- npm 10+
- Docker + Docker Compose
- Expo CLI (`npm install -g expo-cli`)

### 1. Clonar e instalar

```bash
git clone <repo-url> vet-show-fidelidade
cd vet-show-fidelidade

# Copiar variáveis de ambiente
cp .env.example .env

# Instalar todas as dependências
npm run install:all
```

### 2. Configurar .env

```env
DATABASE_URL="postgresql://vetshow:vetshow123@localhost:5432/vetshow_fidelidade"
JWT_SECRET="sua-chave-secreta-aqui-minimo-32-caracteres"
JWT_REFRESH_SECRET="sua-refresh-chave-aqui-minimo-32-caracteres"
```

### 3. Subir o banco de dados

```bash
# Inicia somente o PostgreSQL via Docker
docker-compose up -d postgres

# Aguardar alguns segundos, depois rodar as migrations
npm run db:migrate

# Popular o banco com dados de teste
npm run db:seed
```

### 4. Iniciar em desenvolvimento

```bash
# Terminal 1 — Backend
npm run dev:backend

# Terminal 2 — Admin
npm run dev:admin

# Terminal 3 — Mobile
npm run dev:mobile
```

---

## 🐳 Deploy com Docker

```bash
# Build e inicia todos os serviços
docker-compose up -d

# Ver logs
docker-compose logs -f

# Parar tudo
docker-compose down
```

---

## 🔑 Credenciais de Teste (Seed)

| Tipo | Email | Senha |
|------|-------|-------|
| Super Admin | admin@vetshow.com.br | Admin@123 |
| Gerente | gerente@vetshow.com.br | Admin@123 |
| Atendente | atendente@vetshow.com.br | Attend@123 |
| Cliente | joao.silva@email.com | Cliente@123 |
| Cliente | maria.santos@email.com | Cliente@123 |

---

## 📊 Banco de Dados

### Diagrama de Entidades

```
AdminUser
  ↓ confirma
ManualPayment ─── Contract ─── Pet ─── Client
  ↓ gera              ↓         ↓
PointTransaction   Contract  ReserveFund
                             ↓
                   RewardRedemption ─── Service ─── ServiceCategory
```

### Tabelas Principais

| Tabela | Descrição |
|--------|-----------|
| `admin_users` | Funcionários com acesso ao painel |
| `clients` | Tutores cadastrados no programa |
| `pets` | Pets de cada tutor (pontos são por pet) |
| `plans` | Planos disponíveis (ex: Plano Fidelidade 12 meses) |
| `contracts` | Contratos ativos, expirados ou cancelados |
| `manual_payments` | Pagamentos confirmados manualmente pelo funcionário |
| `extra_contributions` | Aportes extras realizados pelo cliente |
| `point_transactions` | Histórico completo de movimentação de pontos |
| `reserve_funds` | Fundo de reserva por pet (20% dos pontos) |
| `services` | Serviços elegíveis para resgate |
| `service_categories` | Categorias de serviços |
| `reward_redemptions` | Solicitações de resgate de pontos |
| `notifications` | Notificações para clientes |
| `audit_logs` | Log de auditoria de todas as ações |

---

## 🔌 API Endpoints

### Autenticação
```
POST /api/auth/admin/login     — Login do administrador
POST /api/auth/client/login    — Login do cliente (mobile)
POST /api/auth/refresh         — Renovar access token
GET  /api/auth/me              — Dados do usuário logado
```

### Clientes (Admin)
```
GET    /api/clients            — Listar clientes (paginado + busca)
POST   /api/clients            — Criar novo cliente
GET    /api/clients/:id        — Buscar cliente por ID
PUT    /api/clients/:id        — Atualizar dados do cliente
DELETE /api/clients/:id        — Desativar cliente
GET    /api/clients/me/profile — Perfil do cliente logado (mobile)
```

### Pets
```
GET  /api/pets              — Listar pets (admin)
POST /api/pets              — Cadastrar pet (admin)
GET  /api/pets/:id          — Detalhes do pet
PUT  /api/pets/:id          — Atualizar pet
GET  /api/pets/mine/list    — Pets do cliente logado (mobile)
```

### Contratos
```
GET  /api/contracts              — Listar contratos
POST /api/contracts              — Criar contrato
GET  /api/contracts/:id          — Detalhes do contrato
POST /api/contracts/:id/renew    — Renovar contrato (aplica bônus)
POST /api/contracts/:id/cancel   — Cancelar contrato
```

### Pontos e Pagamentos
```
POST /api/points/payments        — Confirmar pagamento + gerar pontos
POST /api/points/contributions   — Registrar aporte extra
GET  /api/points/balance/:petId  — Saldo disponível e reserva
GET  /api/points/history/:petId  — Histórico de transações
```

### Resgates
```
GET  /api/redemptions            — Listar resgates (admin)
POST /api/redemptions            — Solicitar resgate (cliente)
POST /api/redemptions/:id/review — Aprovar ou recusar resgate
POST /api/redemptions/:id/complete — Marcar resgate como concluído
```

### Serviços
```
GET  /api/services               — Listar serviços elegíveis (público)
GET  /api/services/categories    — Listar por categoria
POST /api/services               — Criar serviço (admin)
PUT  /api/services/:id           — Atualizar serviço (admin)
```

### Dashboard
```
GET /api/dashboard/metrics       — Métricas executivas
GET /api/dashboard/activity      — Atividade recente
```

---

## 💰 Regras de Negócio

### Geração de Pontos
```
R$ 1,00 pago → 1 ponto gerado

De cada pagamento:
  80% → Saldo disponível
  20% → Fundo de Reserva

Exemplo: R$ 100,00
  → 80 pontos disponíveis
  → 20 pontos no fundo de reserva
```

### Bônus de Renovação
```
Ao renovar o contrato:
  Bônus = 5% do total no Fundo de Reserva

Exemplo: Fundo = 1.000 pontos
  → Bônus = 50 pontos adicionados ao saldo
```

### Restrições dos Pontos
- ❌ Não podem virar dinheiro
- ❌ Não podem ser transferidos entre pets
- ❌ Não podem ser trocados por produtos
- ✅ Usáveis apenas em: consultas, exames, vacinas, procedimentos, internações, cirurgias

---

## 🔐 Segurança Implementada

| Medida | Implementação |
|--------|--------------|
| Autenticação | JWT (Access 15min + Refresh 7 dias) |
| Senhas | Bcrypt (12 rounds) |
| Rate Limiting | 100 req/15min global, 10 req/15min em /auth |
| Headers | Helmet (CSP, XSS, etc.) |
| CORS | Whitelist por origem configurável |
| Validação | Zod em todos os inputs |
| SQL Injection | Prisma ORM (prepared statements) |
| Roles | SUPER_ADMIN > MANAGER > ATTENDANT > CLIENT |
| Auditoria | Log completo de todas as ações críticas |

---

## 🎨 Design System

### Paleta de Cores
```css
--primary:    #1E3A8A  /* Azul Vet Show */
--primary-dk: #1E40AF  /* Azul Escuro */
--gold:       #D4AF37  /* Dourado */
--gold-light: #F4D03F  /* Dourado Claro */
--success:    #16A34A  /* Verde */
--warning:    #F59E0B  /* Laranja */
--danger:     #DC2626  /* Vermelho */
```

### Princípios de UI
- **Admin**: Estilo Stripe — limpo, denso, focado em dados, tabelas elegantes
- **Mobile**: Estilo Nubank/Inter — espaçoso, gamificado, botões grandes, feedback visual

---

## 🏗️ Decisões Arquiteturais

### Por que monorepo?
Facilita compartilhar tipos TypeScript, ambiente de desenvolvimento unificado, e deploys coordenados sem overhead de múltiplos repositórios.

### Por que Repository Pattern não explícito?
O Prisma Client já funciona como uma camada de abstração do banco. Adicionar uma camada de Repository separada seria over-engineering para este projeto. A camada de Service é suficiente para isolar a lógica de negócio do acesso a dados.

### Por que pontos por Pet e não por Cliente?
Regra de negócio da Vet Show. Cada animal tem seu histórico independente, permitindo granularidade no controle de benefícios por paciente.

### Por que sem integração de pagamento?
A clínica já possui processos financeiros próprios (ERP, sistema de caixa). O sistema de fidelidade é um overlay de benefícios, não um sistema financeiro.

### Por que JWT duplo (Access + Refresh)?
O Access Token de 15 minutos minimiza o impacto de tokens vazados. O Refresh Token de 7 dias mantém a UX fluida sem re-login constante.

---

## 🚀 Guia de Deploy em Produção

### Variáveis Obrigatórias em Produção

```env
NODE_ENV=production
DATABASE_URL=postgresql://...
JWT_SECRET=<string aleatória 64+ chars>
JWT_REFRESH_SECRET=<string aleatória 64+ chars>
CORS_ORIGINS=https://admin.seudominio.com.br
```

### Com Docker (recomendado)

```bash
# 1. Configure .env com variáveis de produção
# 2. Build e suba todos os serviços
docker-compose up -d --build

# 3. Execute as migrations
docker-compose exec backend npx prisma migrate deploy

# 4. (Opcional) Seed inicial
docker-compose exec backend npx prisma db seed
```

### Sem Docker (VPS tradicional)

```bash
# Backend
cd backend
npm install
npm run build
npx prisma migrate deploy
node dist/server.js

# Admin
cd admin
npm install
npm run build
npm start
```

### Recomendações de Infraestrutura
- **Banco**: PostgreSQL gerenciado (RDS, Supabase, Neon)
- **Backend**: Railway, Render, ou VPS (Ubuntu + PM2 + Nginx)
- **Admin**: Vercel (Next.js otimizado) ou Railway
- **Mobile**: Expo EAS Build → App Store + Google Play

---

## 📱 Build do App Mobile

```bash
# Instalar Expo EAS CLI
npm install -g eas-cli

# Login Expo
eas login

# Configurar build
eas build:configure

# Build para Android
eas build --platform android

# Build para iOS
eas build --platform ios

# Submit às lojas
eas submit --platform android
eas submit --platform ios
```

---

## 🧪 Dados de Teste (Seed)

O seed cria automaticamente:
- 3 usuários admin (super admin, gerente, atendente)
- 1 plano ativo (Plano Fidelidade Vet Show)
- 5 categorias de serviço + 12 serviços elegíveis
- 3 clientes com endereços
- 4 pets (Thor🐕, Luna🐈, Mel🐕, Simba🐈)
- 4 contratos (3 ativos, 1 pendente de renovação)
- Histórico de pagamentos e pontos gerados
- 1 resgate concluído
- Notificações de boas-vindas

---

## 📄 Licença

Este projeto é proprietário da Vet Show Clínica Veterinária.
Todos os direitos reservados © 2025 Vet Show.
