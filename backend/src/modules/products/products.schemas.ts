import { z } from 'zod';

const variantSchema = z.object({
  sku: z.string().min(1),
  price: z.number().positive(),
  stock: z.number().int().min(0).default(0),
  attributes: z.record(z.string()),
});

export const createProductSchema = z.object({
  name: z.string().min(1).max(200),
  slug: z
    .string()
    .min(1)
    .max(200)
    .regex(/^[a-z0-9-]+$/, 'Slug must be lowercase letters, numbers and hyphens only'),
  description: z.string().min(1),
  categoryId: z.string().uuid('Invalid category ID'),
  isActive: z.boolean().default(true),
  isFeatured: z.boolean().default(false),
  images: z
    .array(z.object({ url: z.string().url(), altText: z.string().optional(), position: z.number().int().default(0) }))
    .min(1, 'At least one image is required'),
  variants: z.array(variantSchema).min(1, 'At least one variant is required'),
});

export const updateProductSchema = createProductSchema
  .omit({ images: true, variants: true })
  .partial();

export const productParamsSchema = z.object({
  id: z.string().uuid('Invalid product ID'),
});

export const productQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(20),
  categoryId: z.string().uuid().optional(),
  search: z.string().optional(),
  minPrice: z.coerce.number().positive().optional(),
  maxPrice: z.coerce.number().positive().optional(),
  featured: z.coerce.boolean().optional(),
  sortBy: z.enum(['price_asc', 'price_desc', 'newest', 'name']).default('newest'),
  includeInactive: z.coerce.boolean().optional(),
});

export const updateVariantSchema = z.object({
  stock: z.number().int().min(0).optional(),
  price: z.number().positive().optional(),
});

export const createVariantSchema = z.object({
  sku: z.string().min(1),
  price: z.number().positive(),
  stock: z.number().int().min(0).default(0),
  attributes: z.record(z.string()),
});

export const variantParamsSchema = z.object({
  id: z.string().uuid('Invalid product ID'),
  variantId: z.string().uuid('Invalid variant ID'),
});

export type UpdateVariantInput = z.infer<typeof updateVariantSchema>;
export type CreateVariantInput = z.infer<typeof createVariantSchema>;
export type CreateProductInput = z.infer<typeof createProductSchema>;
export type UpdateProductInput = z.infer<typeof updateProductSchema>;
export type ProductQuery = z.infer<typeof productQuerySchema>;
