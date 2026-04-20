import { prisma } from '../../config/prisma';
import { AppError } from '../../middleware/errorHandler';
import type { CreateProductInput, UpdateProductInput, ProductQuery, CreateVariantInput } from './products.schemas';

const productSelect = {
  id: true,
  name: true,
  slug: true,
  description: true,
  isActive: true,
  isFeatured: true,
  createdAt: true,
  category: { select: { id: true, name: true, slug: true } },
  images: { orderBy: { position: 'asc' as const } },
  variants: true,
  _count: { select: { reviews: true } },
};

export async function getProducts(query: ProductQuery) {
  const { page, limit, categoryId, search, minPrice, maxPrice, featured, sortBy, includeInactive } = query;
  const skip = (page - 1) * limit;

  const where = {
    ...(!includeInactive && { isActive: true }),
    ...(categoryId && { categoryId }),
    ...(featured !== undefined && { isFeatured: featured }),
    ...(search && {
      OR: [
        { name: { contains: search, mode: 'insensitive' as const } },
        { description: { contains: search, mode: 'insensitive' as const } },
      ],
    }),
    ...(minPrice !== undefined || maxPrice !== undefined
      ? {
          variants: {
            some: {
              price: {
                ...(minPrice !== undefined && { gte: minPrice }),
                ...(maxPrice !== undefined && { lte: maxPrice }),
              },
            },
          },
        }
      : {}),
  };

  const orderBy =
    sortBy === 'newest'
      ? { createdAt: 'desc' as const }
      : sortBy === 'name'
      ? { name: 'asc' as const }
      : { createdAt: 'desc' as const };

  const [products, total] = await prisma.$transaction([
    prisma.product.findMany({ where, select: productSelect, skip, take: limit, orderBy }),
    prisma.product.count({ where }),
  ]);

  return {
    data: products,
    pagination: { total, page, limit, pages: Math.ceil(total / limit) },
  };
}

export async function getProductBySlug(slugOrId: string) {
  const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(slugOrId);
  const product = await prisma.product.findUnique({
    where: isUuid ? { id: slugOrId } : { slug: slugOrId },
    include: {
      category: true,
      images: { orderBy: { position: 'asc' } },
      variants: true,
      reviews: {
        take: 5,
        orderBy: { createdAt: 'desc' },
        include: { user: { select: { profile: { select: { firstName: true, lastName: true, avatarUrl: true } } } } },
      },
      _count: { select: { reviews: true } },
    },
  });

  if (!product) throw new AppError('Product not found', 404);
  return product;
}

export async function createProduct(input: CreateProductInput) {
  const { images, variants, ...productData } = input;

  const category = await prisma.category.findUnique({ where: { id: productData.categoryId } });
  if (!category) throw new AppError('Category not found', 404);

  return prisma.product.create({
    data: {
      ...productData,
      images: { create: images },
      variants: {
        create: variants.map((v) => ({ ...v, price: v.price })),
      },
    },
    include: { images: true, variants: true, category: true },
  });
}

export async function updateProduct(id: string, input: UpdateProductInput) {
  const product = await prisma.product.findUnique({ where: { id } });
  if (!product) throw new AppError('Product not found', 404);

  return prisma.product.update({ where: { id }, data: input });
}

export async function deleteProduct(id: string) {
  const product = await prisma.product.findUnique({ where: { id } });
  if (!product) throw new AppError('Product not found', 404);

  // Soft delete
  return prisma.product.update({ where: { id }, data: { isActive: false } });
}

export async function updateVariant(productId: string, variantId: string, input: { stock?: number; price?: number }) {
  const variant = await prisma.productVariant.findFirst({
    where: { id: variantId, productId },
  });
  if (!variant) throw new AppError('Variant not found', 404);

  return prisma.productVariant.update({
    where: { id: variantId },
    data: input,
  });
}

export async function deleteVariant(productId: string, variantId: string) {
  const variant = await prisma.productVariant.findFirst({
    where: { id: variantId, productId },
  });
  if (!variant) throw new AppError('Variant not found', 404);

  await prisma.productVariant.delete({ where: { id: variantId } });
}

export async function addVariant(productId: string, input: CreateVariantInput) {
  const product = await prisma.product.findUnique({ where: { id: productId } });
  if (!product) throw new AppError('Product not found', 404);

  const existing = await prisma.productVariant.findFirst({ where: { sku: input.sku } });
  if (existing) throw new AppError('SKU already exists', 409);

  return prisma.productVariant.create({
    data: { ...input, productId },
  });
}

export async function getFeaturedProducts() {
  return prisma.product.findMany({
    where: { isFeatured: true, isActive: true },
    select: productSelect,
    take: 10,
  });
}
