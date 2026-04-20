import { Prisma } from '@prisma/client';
import { prisma } from '../../config/prisma';
import { AppError } from '../../middleware/errorHandler';
import { clearCart } from '../cart/cart.service';
import type { CreateOrderInput, UpdateOrderStatusInput, OrderQuery } from './orders.schemas';

const orderInclude = {
  items: {
    include: {
      variant: {
        include: {
          product: { select: { name: true, slug: true } },
        },
      },
    },
  },
  payment: true,
  address: true,
  coupon: { select: { code: true, discountType: true, discountValue: true } },
};

export async function createOrder(userId: string, input: CreateOrderInput) {
  // 1. Obtener carrito con items
  const cart = await prisma.cart.findUnique({
    where: { userId },
    include: {
      items: {
        include: { variant: { include: { product: true } } },
      },
    },
  });

  if (!cart || cart.items.length === 0) {
    throw new AppError('Cart is empty', 400);
  }

  // 2. Verificar dirección
  const address = await prisma.address.findFirst({
    where: { id: input.addressId, userId },
  });
  if (!address) throw new AppError('Address not found', 404);

  // 3. Calcular subtotal y verificar stock
  for (const item of cart.items) {
    if (!item.variant.product.isActive) {
      throw new AppError(`Product "${item.variant.product.name}" is no longer available`, 400);
    }
    if (item.variant.stock < item.quantity) {
      throw new AppError(`Not enough stock for "${item.variant.product.name}"`, 400);
    }
  }

  let subtotal = cart.items.reduce(
    (sum: number, item: typeof cart.items[number]) => sum + Number(item.variant.price) * item.quantity,
    0
  );

  // 4. Aplicar cupón si existe
  let discount = 0;
  let couponId: string | undefined;

  if (input.couponCode) {
    const coupon = await prisma.coupon.findUnique({
      where: { code: input.couponCode },
      include: { orders: { where: { userId } } },
    });

    if (!coupon || !coupon.isActive) throw new AppError('Invalid coupon code', 400);
    if (coupon.expiresAt && coupon.expiresAt < new Date()) throw new AppError('Coupon has expired', 400);
    if (coupon.maxUses && coupon.usedCount >= coupon.maxUses) throw new AppError('Coupon usage limit reached', 400);
    if (coupon.orders.length > 0) throw new AppError('Coupon already used', 400);
    if (coupon.minOrderAmount && subtotal < Number(coupon.minOrderAmount)) {
      throw new AppError(`Minimum order amount for this coupon is $${coupon.minOrderAmount}`, 400);
    }

    discount =
      coupon.discountType === 'PERCENTAGE'
        ? (subtotal * Number(coupon.discountValue)) / 100
        : Number(coupon.discountValue);

    couponId = coupon.id;
  }

  const shippingCost = input.shippingCost ?? 0;
  const total = Math.max(0, subtotal - discount + shippingCost);

  // 5. Crear orden en transacción atómica
  const order = await prisma.$transaction(async (tx: Prisma.TransactionClient) => {
    const newOrder = await tx.order.create({
      data: {
        userId,
        addressId: address.id,
        addressSnapshot: address,
        subtotal,
        discount,        shippingCost,        total,
        couponId,
        notes: input.notes,
        items: {
          create: (cart.items as typeof cart.items).map((item: typeof cart.items[number]) => ({
            variantId: item.variantId,
            productSnapshot: {
              name: item.variant.product.name,
              slug: item.variant.product.slug,
              attributes: item.variant.attributes,
            },
            quantity: item.quantity,
            unitPrice: item.variant.price,
            totalPrice: Number(item.variant.price) * item.quantity,
          })),
        },
      },
      include: orderInclude,
    });

    // Descontar stock
    for (const item of cart.items as typeof cart.items) {
      await tx.productVariant.update({
        where: { id: item.variantId },
        data: { stock: { decrement: item.quantity } },
      });
    }

    // Registrar uso del cupón
    if (couponId) {
      await tx.coupon.update({
        where: { id: couponId },
        data: { usedCount: { increment: 1 } },
      });
      await tx.couponUsage.create({
        data: { couponId, userId },
      });
    }

    return newOrder;
  });

  // 6. Vaciar carrito
  await clearCart(userId);

  return order;
}

export async function getUserOrders(userId: string, query: OrderQuery) {
  const { page, limit, status } = query;
  const skip = (page - 1) * limit;

  const where = { userId, ...(status && { status }) };

  const [orders, total] = await prisma.$transaction([
    prisma.order.findMany({
      where,
      include: orderInclude,
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' },
    }),
    prisma.order.count({ where }),
  ]);

  return { data: orders, pagination: { total, page, limit, pages: Math.ceil(total / limit) } };
}

export async function getOrderById(userId: string, orderId: string) {
  const order = await prisma.order.findFirst({
    where: { id: orderId, userId },
    include: orderInclude,
  });

  if (!order) throw new AppError('Order not found', 404);
  return order;
}

// Admin: todas las órdenes
export async function getAllOrders(query: OrderQuery) {
  const { page, limit, status } = query;
  const skip = (page - 1) * limit;
  const where = status ? { status } : {};

  const [orders, total] = await prisma.$transaction([
    prisma.order.findMany({
      where,
      include: { ...orderInclude, user: { select: { id: true, email: true, profile: { select: { firstName: true, lastName: true } } } } },
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' },
    }),
    prisma.order.count({ where }),
  ]);

  return { data: orders, pagination: { total, page, limit, pages: Math.ceil(total / limit) } };
}

// Admin: cambiar estado
export async function updateOrderStatus(orderId: string, input: UpdateOrderStatusInput) {
  const order = await prisma.order.findUnique({ where: { id: orderId } });
  if (!order) throw new AppError('Order not found', 404);

  return prisma.order.update({
    where: { id: orderId },
    data: { status: input.status },
    include: orderInclude,
  });
}
