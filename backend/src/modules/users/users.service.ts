import { prisma } from '../../config/prisma';
import { AppError } from '../../middleware/errorHandler';
import type { UpdateProfileInput, CreateAddressInput, UpdateAddressInput } from './users.schemas';

// ─── Profile ──────────────────────────────────────────────────────────────────

export async function getProfile(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      email: true,
      role: true,
      createdAt: true,
      profile: {
        select: {
          firstName: true,
          lastName: true,
          phone: true,
          avatarUrl: true,
        },
      },
    },
  });

  if (!user) throw new AppError('User not found', 404);
  return user;
}

export async function updateProfile(userId: string, input: UpdateProfileInput) {
  const profile = await prisma.profile.update({
    where: { userId },
    data: input,
  });
  return profile;
}

// ─── Addresses ────────────────────────────────────────────────────────────────

export async function getAddresses(userId: string) {
  return prisma.address.findMany({
    where: { userId },
    orderBy: [{ isDefault: 'desc' }, { createdAt: 'asc' }],
  });
}

export async function createAddress(userId: string, input: CreateAddressInput) {
  // Si la nueva es default, quitar default de las demás
  if (input.isDefault) {
    await prisma.address.updateMany({
      where: { userId },
      data: { isDefault: false },
    });
  }

  return prisma.address.create({
    data: { userId, ...input },
  });
}

export async function updateAddress(userId: string, addressId: string, input: UpdateAddressInput) {
  const address = await prisma.address.findFirst({
    where: { id: addressId, userId },
  });

  if (!address) throw new AppError('Address not found', 404);

  if (input.isDefault) {
    await prisma.address.updateMany({
      where: { userId },
      data: { isDefault: false },
    });
  }

  return prisma.address.update({
    where: { id: addressId },
    data: input,
  });
}

export async function deleteAddress(userId: string, addressId: string) {
  const address = await prisma.address.findFirst({
    where: { id: addressId, userId },
  });

  if (!address) throw new AppError('Address not found', 404);

  await prisma.address.delete({ where: { id: addressId } });
}
