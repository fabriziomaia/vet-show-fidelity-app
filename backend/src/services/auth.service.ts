import bcrypt from 'bcryptjs';
import { prisma } from '../config/prisma';
import { signAccessToken, signRefreshToken, verifyRefreshToken } from '../utils/jwt';
import { UnauthorizedError } from '../utils/AppError';

export class AuthService {
  // ── Admin Login ──────────────────────────────────────────
  async adminLogin(email: string, password: string) {
    const user = await prisma.adminUser.findUnique({ where: { email } });
    if (!user || !user.isActive) throw new UnauthorizedError('Invalid credentials');

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) throw new UnauthorizedError('Invalid credentials');

    await prisma.adminUser.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() },
    });

    const payload = { sub: user.id, email: user.email, role: user.role, type: 'ADMIN' as const };
    return {
      accessToken: signAccessToken(payload),
      refreshToken: signRefreshToken(payload),
      user: { id: user.id, name: user.name, email: user.email, role: user.role },
    };
  }

  // ── Client Login ─────────────────────────────────────────
  async clientLogin(email: string, password: string) {
    const client = await prisma.client.findUnique({ where: { email } });
    if (!client || !client.isActive) throw new UnauthorizedError('Invalid credentials');

    const valid = await bcrypt.compare(password, client.passwordHash);
    if (!valid) throw new UnauthorizedError('Invalid credentials');

    await prisma.client.update({
      where: { id: client.id },
      data: { lastLoginAt: new Date() },
    });

    const payload = { sub: client.id, email: client.email, role: 'CLIENT', type: 'CLIENT' as const };
    return {
      accessToken: signAccessToken(payload),
      refreshToken: signRefreshToken(payload),
      user: { id: client.id, name: client.name, email: client.email },
    };
  }

  // ── Refresh Token ─────────────────────────────────────────
  async refresh(refreshToken: string) {
    const payload = verifyRefreshToken(refreshToken);

    if (payload.type === 'ADMIN') {
      const user = await prisma.adminUser.findUnique({ where: { id: payload.sub } });
      if (!user || !user.isActive) throw new UnauthorizedError('User inactive or not found');
      const newPayload = { sub: user.id, email: user.email, role: user.role, type: 'ADMIN' as const };
      return { accessToken: signAccessToken(newPayload) };
    }

    const client = await prisma.client.findUnique({ where: { id: payload.sub } });
    if (!client || !client.isActive) throw new UnauthorizedError('Client inactive or not found');
    const newPayload = { sub: client.id, email: client.email, role: 'CLIENT', type: 'CLIENT' as const };
    return { accessToken: signAccessToken(newPayload) };
  }
}

export const authService = new AuthService();
