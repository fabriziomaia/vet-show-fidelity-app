# ── Build Stage ──────────────────────────────────
FROM node:20-alpine AS builder

WORKDIR /app

# Install dependencies
COPY package.json package-lock.json* ./
RUN npm ci --only=production --frozen-lockfile

# Copy source and build
COPY . .
RUN npx prisma generate
RUN npm run build

# ── Production Stage ─────────────────────────────
FROM node:20-alpine AS runner

WORKDIR /app
ENV NODE_ENV=production

# Copy built artifacts
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/prisma ./prisma
COPY --from=builder /app/package.json ./

# Create logs directory
RUN mkdir -p logs && addgroup -S vetshow && adduser -S vetshow -G vetshow
USER vetshow

EXPOSE 3001

# Run migrations then start
CMD ["sh", "-c", "npx prisma migrate deploy && node dist/server.js"]
