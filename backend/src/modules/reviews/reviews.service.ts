import { prisma } from '../../config/prisma';
import { AppError } from '../../middleware/errorHandler';
import type { CreateReviewInput, UpdateReviewInput, ReviewQuery } from './reviews.schemas';

const reviewInclude = {
  user: {
    select: {
      id: true,
      profile: { select: { firstName: true, lastName: true, avatarUrl: true } },
    },
  },
};

export async function createReview(userId: string, input: CreateReviewInput) {
  // Solo usuarios con compra confirmada pueden dejar reseña
  const hasPurchased = await prisma.order.findFirst({
    where: {
      userId,
      status: { in: ['PAID', 'PROCESSING', 'SHIPPED', 'DELIVERED'] },
      items: { some: { variant: { productId: input.productId } } },
    },
  });

  if (!hasPurchased) {
    throw new AppError('You can only review products you have purchased', 403);
  }

  const existing = await prisma.review.findUnique({
    where: { userId_productId: { userId, productId: input.productId } },
  });

  if (existing) throw new AppError('You have already reviewed this product', 409);

  return prisma.review.create({
    data: { userId, ...input },
    include: reviewInclude,
  });
}

export async function getProductReviews(productId: string, query: ReviewQuery) {
  const { page, limit } = query;
  const skip = (page - 1) * limit;

  const [reviews, total] = await prisma.$transaction([
    prisma.review.findMany({
      where: { productId },
      include: reviewInclude,
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' },
    }),
    prisma.review.count({ where: { productId } }),
  ]);

  const avgRating = await prisma.review.aggregate({
    where: { productId },
    _avg: { rating: true },
  });

  return {
    data: reviews,
    avgRating: avgRating._avg.rating ?? 0,
    pagination: { total, page, limit, pages: Math.ceil(total / limit) },
  };
}

export async function updateReview(userId: string, reviewId: string, input: UpdateReviewInput) {
  const review = await prisma.review.findFirst({ where: { id: reviewId, userId } });
  if (!review) throw new AppError('Review not found', 404);

  return prisma.review.update({
    where: { id: reviewId },
    data: input,
    include: reviewInclude,
  });
}

export async function deleteReview(userId: string, reviewId: string, role: string) {
  const where = role === 'CUSTOMER' ? { id: reviewId, userId } : { id: reviewId };
  const review = await prisma.review.findFirst({ where });
  if (!review) throw new AppError('Review not found', 404);

  await prisma.review.delete({ where: { id: reviewId } });
}
