#!/usr/bin/env bash
set -e

echo "🐾 Vet Show Fidelidade — Setup Script"
echo "======================================"

# Check prerequisites
command -v node >/dev/null 2>&1 || { echo "❌ Node.js não encontrado. Instale via https://nodejs.org"; exit 1; }
command -v npm >/dev/null 2>&1  || { echo "❌ npm não encontrado."; exit 1; }
command -v docker >/dev/null 2>&1 || echo "⚠️  Docker não encontrado. Necessário para modo Docker."

echo "✅ Node.js $(node -v)"
echo "✅ npm $(npm -v)"

# Copy .env
if [ ! -f .env ]; then
  cp .env.example .env
  echo "✅ .env criado a partir de .env.example"
  echo "⚠️  Configure as variáveis em .env antes de prosseguir."
fi

# Install root deps
echo ""
echo "📦 Instalando dependências raiz..."
npm install

# Backend
echo ""
echo "📦 Instalando dependências do backend..."
cd backend && npm install && cd ..

# Admin
echo ""
echo "📦 Instalando dependências do admin..."
cd admin && npm install && cd ..

# Mobile
echo ""
echo "📦 Instalando dependências do mobile..."
cd mobile && npm install && cd ..

echo ""
echo "✅ Setup concluído!"
echo ""
echo "📋 Próximos passos:"
echo "  1. Configure .env com suas variáveis"
echo "  2. Inicie o banco: docker-compose up -d postgres"
echo "  3. Execute as migrations: npm run db:migrate"
echo "  4. Popule com dados: npm run db:seed"
echo "  5. Inicie o backend: npm run dev:backend"
echo "  6. Inicie o admin: npm run dev:admin"
echo "  7. Inicie o mobile: npm run dev:mobile"
