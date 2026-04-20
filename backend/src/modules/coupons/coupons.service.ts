import { prisma } from '../../config/prisma';
import { AppError } from '../../middleware/errorHandler';
import type { CreateCouponInput, UpdateCouponInput, ValidateCouponInput } from './coupons.schemas';

export async function validateCoupon(userId: string, input: ValidateCouponInput) {
  const coupon = await prisma.coupon.findUnique({
    where: { code: input.code },
    include: { orders: { where: { userId } } },
  });

  if (!coupon || !coupon.isActive) throw new AppError('Invalid coupon code', 400);
  if (coupon.expiresAt && coupon.expiresAt < new Date()) throw new AppError('Coupon has expired', 400);
  if (coupon.maxUses && coupon.usedCount >= coupon.maxUses) throw new AppError('Coupon usage limit reached', 400);
  if (coupon.orders.length > 0) throw new AppError('Coupon already used', 400);
  if (coupon.minOrderAmount && input.orderAmount < Number(coupon.minOrderAmount)) {
    throw new AppError(`Minimum order amount is $${coupon.minOrderAmount}`, 400);
  }

  const discount =
    coupon.discountType === 'PERCENTAGE'
      ? (input.orderAmount * Number(coupon.discountValue)) / 100
      : Number(coupon.discountValue);

  return {
    valid: true,
    code: coupon.code,
    discountType: coupon.discountType,
    discountValue: Number(coupon.discountValue),
    discount: Math.min(discount, input.orderAmount),
  };
}

export async function getAllCoupons() {
  return prisma.coupon.findMany({ orderBy: { createdAt: 'desc' } });
}

export async function createCoupon(input: CreateCouponInput) {
  const existing = await prisma.coupon.findUnique({ where: { code: input.code } });
  if (existing) throw new AppError('Coupon code already exists', 409);

  return prisma.coupon.create({ data: input });
}

export async function updateCoupon(id: string, input: UpdateCouponInput) {
  const coupon = await prisma.coupon.findUnique({ where: { id } });
  if (!coupon) throw new AppError('Coupon not found', 404);

  return prisma.coupon.update({ where: { id }, data: input });
}

export async function deleteCoupon(id: string) {
  const coupon = await prisma.coupon.findUnique({ where: { id } });
  if (!coupon) throw new AppError('Coupon not found', 404);

  await prisma.coupon.delete({ where: { id } });
}
