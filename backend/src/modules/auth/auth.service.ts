import bcrypt from 'bcryptjs';
import jwt, { type SignOptions } from 'jsonwebtoken';
import { v4 as uuidv4 } from 'uuid';
import { prisma } from '../../config/prisma';
import { env } from '../../config/env';
import { AppError } from '../../middleware/errorHandler';
import type { RegisterInput, LoginInput } from './auth.schemas';

const SALT_ROUNDS = 12;

// ─── Token helpers ────────────────────────────────────────────────────────────

function generateAccessToken(userId: string, role: string): string {
  const options: SignOptions = { expiresIn: env.JWT_ACCESS_EXPIRES_IN as SignOptions['expiresIn'] };
  return jwt.sign({ userId, role }, env.JWT_ACCESS_SECRET, options);
}

function generateRefreshToken(): string {
  return uuidv4();
}

// ─── Service ──────────────────────────────────────────────────────────────────

export async function register(input: RegisterInput) {
  const existing = await prisma.user.findUnique({
    where: { email: input.email },
  });

  if (existing) {
    throw new AppError('Email already in use', 409);
  }

  const passwordHash = await bcrypt.hash(input.password, SALT_ROUNDS);

  const user = await prisma.user.create({
    data: {
      email: input.email,
      passwordHash,
      profile: {
        create: {
          firstName: input.firstName,
          lastName: input.lastName,
        },
      },
    },
    select: {
      id: true,
      email: true,
      role: true,
      profile: {
        select: { firstName: true, lastName: true },
      },
    },
  });

  const accessToken = generateAccessToken(user.id, user.role);
  const refreshToken = generateRefreshToken();

  await prisma.refreshToken.create({
    data: {
      userId: user.id,
      token: refreshToken,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 días
    },
  });

  return { user, accessToken, refreshToken };
}

export async function login(input: LoginInput) {
  const user = await prisma.user.findUnique({
    where: { email: input.email },
    select: {
      id: true,
      email: true,
      passwordHash: true,
      role: true,
      isActive: true,
      profile: {
        select: { firstName: true, lastName: true },
      },
    },
  });

  if (!user || !user.passwordHash) {
    throw new AppError('Invalid credentials', 401);
  }

  if (!user.isActive) {
    throw new AppError('Account is disabled', 403);
  }

  const passwordMatch = await bcrypt.compare(input.password, user.passwordHash);
  if (!passwordMatch) {
    throw new AppError('Invalid credentials', 401);
  }

  const accessToken = generateAccessToken(user.id, user.role);
  const refreshToken = generateRefreshToken();

  await prisma.refreshToken.create({
    data: {
      userId: user.id,
      token: refreshToken,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    },
  });

  const { passwordHash: _, ...userWithoutPassword } = user;

  return { user: userWithoutPassword, accessToken, refreshToken };
}

export async function refreshAccessToken(token: string) {
  const stored = await prisma.refreshToken.findUnique({
    where: { token },
    include: { user: { select: { id: true, role: true, isActive: true } } },
  });

  if (!stored || stored.expiresAt < new Date()) {
    // Eliminar token expirado si existe
    if (stored) await prisma.refreshToken.delete({ where: { token } });
    throw new AppError('Invalid or expired refresh token', 401);
  }

  if (!stored.user.isActive) {
    throw new AppError('Account is disabled', 403);
  }

  // Refresh token rotation: eliminamos el anterior y emitimos uno nuevo
  await prisma.refreshToken.delete({ where: { token } });

  const newAccessToken = generateAccessToken(stored.user.id, stored.user.role);
  const newRefreshToken = generateRefreshToken();

  await prisma.refreshToken.create({
    data: {
      userId: stored.user.id,
      token: newRefreshToken,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    },
  });

  return { accessToken: newAccessToken, refreshToken: newRefreshToken };
}

export async function logout(token: string) {
  await prisma.refreshToken.deleteMany({ where: { token } });
}

export async function forgotPassword(email: string) {
  const user = await prisma.user.findUnique({ where: { email } });

  // Always return the same message to avoid leaking whether an email exists
  if (!user) {
    return { message: 'Si el email existe, recibirás instrucciones para restablecer tu contraseña.' };
  }

  const resetToken = jwt.sign(
    { userId: user.id, purpose: 'password-reset' },
    env.JWT_ACCESS_SECRET,
    { expiresIn: '15m' },
  );

  // In development we just log the token — no email service configured yet
  console.log(`[DEV] Reset password token for ${email}:\n${resetToken}\n`);

  return { message: 'Si el email existe, recibirás instrucciones para restablecer tu contraseña.' };
}

export async function resetPassword(token: string, newPassword: string) {
  let payload: { userId: string; purpose: string };
  try {
    payload = jwt.verify(token, env.JWT_ACCESS_SECRET) as typeof payload;
  } catch {
    throw new AppError('Token inválido o expirado', 400);
  }

  if (payload.purpose !== 'password-reset') {
    throw new AppError('Token inválido', 400);
  }

  const passwordHash = await bcrypt.hash(newPassword, SALT_ROUNDS);
  await prisma.user.update({ where: { id: payload.userId }, data: { passwordHash } });

  return { message: 'Contraseña actualizada correctamente.' };
}
