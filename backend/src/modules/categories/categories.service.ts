import { prisma } from '../../config/prisma';
import { AppError } from '../../middleware/errorHandler';
import type { CreateCategoryInput, UpdateCategoryInput } from './categories.schemas';

export async function getAllCategories() {
  return prisma.category.findMany({
    where: { parentId: null }, // solo raíces
    include: {
      children: {
        include: { children: true }, // hasta 2 niveles
      },
    },
    orderBy: { name: 'asc' },
  });
}

export async function getCategoryBySlug(slug: string) {
  const category = await prisma.category.findUnique({
    where: { slug },
    include: {
      children: true,
      products: {
        where: { isActive: true },
        select: { id: true, name: true, slug: true },
        take: 20,
      },
    },
  });

  if (!category) throw new AppError('Category not found', 404);
  return category;
}

export async function createCategory(input: CreateCategoryInput) {
  if (input.parentId) {
    const parent = await prisma.category.findUnique({ where: { id: input.parentId } });
    if (!parent) throw new AppError('Parent category not found', 404);
  }

  return prisma.category.create({ data: input });
}

export async function updateCategory(id: string, input: UpdateCategoryInput) {
  const category = await prisma.category.findUnique({ where: { id } });
  if (!category) throw new AppError('Category not found', 404);

  return prisma.category.update({ where: { id }, data: input });
}

export async function deleteCategory(id: string) {
  const category = await prisma.category.findUnique({
    where: { id },
    include: { children: true, products: true },
  });

  if (!category) throw new AppError('Category not found', 404);
  if (category.children.length > 0) throw new AppError('Cannot delete category with subcategories', 400);
  if (category.products.length > 0) throw new AppError('Cannot delete category with products', 400);

  await prisma.category.delete({ where: { id } });
}
