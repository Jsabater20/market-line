import { prisma } from '../../config/prisma';
import { AppError } from '../../middleware/errorHandler';
import type { AddToCartInput, UpdateCartItemInput } from './cart.schemas';

const cartInclude = {
  items: {
    include: {
      variant: {
        include: {
          product: {
            select: {
              id: true,
              name: true,
              slug: true,
              images: { take: 1, orderBy: { position: 'asc' as const } },
            },
          },
        },
      },
    },
    orderBy: { createdAt: 'asc' as const },
  },
};

async function getOrCreateCart(userId: string) {
  return prisma.cart.upsert({
    where: { userId },
    create: { userId },
    update: {},
    include: cartInclude,
  });
}

export async function getCart(userId: string) {
  const cart = await prisma.cart.findUnique({
    where: { userId },
    include: cartInclude,
  });

  if (!cart) return { items: [], total: 0 };

  const total = cart.items.reduce(
    (sum, item) => sum + Number(item.variant.price) * item.quantity,
    0
  );

  return { ...cart, total };
}

export async function addToCart(userId: string, input: AddToCartInput) {
  const variant = await prisma.productVariant.findUnique({
    where: { id: input.variantId },
    include: { product: { select: { isActive: true } } },
  });

  if (!variant || !variant.product.isActive) {
    throw new AppError('Product not available', 404);
  }

  if (variant.stock < input.quantity) {
    throw new AppError(`Only ${variant.stock} units available`, 400);
  }

  const cart = await getOrCreateCart(userId);

  const existingItem = await prisma.cartItem.findUnique({
    where: { cartId_variantId: { cartId: cart.id, variantId: input.variantId } },
  });

  if (existingItem) {
    const newQuantity = existingItem.quantity + input.quantity;
    if (variant.stock < newQuantity) {
      throw new AppError(`Only ${variant.stock} units available`, 400);
    }
    await prisma.cartItem.update({
      where: { id: existingItem.id },
      data: { quantity: newQuantity },
    });
  } else {
    await prisma.cartItem.create({
      data: { cartId: cart.id, variantId: input.variantId, quantity: input.quantity },
    });
  }

  return getCart(userId);
}

export async function updateCartItem(userId: string, variantId: string, input: UpdateCartItemInput) {
  const cart = await prisma.cart.findUnique({ where: { userId } });
  if (!cart) throw new AppError('Cart not found', 404);

  const item = await prisma.cartItem.findUnique({
    where: { cartId_variantId: { cartId: cart.id, variantId } },
    include: { variant: true },
  });

  if (!item) throw new AppError('Item not found in cart', 404);

  if (item.variant.stock < input.quantity) {
    throw new AppError(`Only ${item.variant.stock} units available`, 400);
  }

  await prisma.cartItem.update({
    where: { id: item.id },
    data: { quantity: input.quantity },
  });

  return getCart(userId);
}

export async function removeFromCart(userId: string, variantId: string) {
  const cart = await prisma.cart.findUnique({ where: { userId } });
  if (!cart) throw new AppError('Cart not found', 404);

  const item = await prisma.cartItem.findUnique({
    where: { cartId_variantId: { cartId: cart.id, variantId } },
  });

  if (!item) throw new AppError('Item not found in cart', 404);

  await prisma.cartItem.delete({ where: { id: item.id } });

  return getCart(userId);
}

export async function clearCart(userId: string) {
  const cart = await prisma.cart.findUnique({ where: { userId } });
  if (!cart) return;

  await prisma.cartItem.deleteMany({ where: { cartId: cart.id } });
}
