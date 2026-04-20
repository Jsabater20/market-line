import { apiClient } from './client';

export interface Product {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  isFeatured: boolean;
  isActive: boolean;
  images: { id: string; url: string; altText: string | null; position: number }[];
  variants: {
    id: string;
    sku: string;
    price: number;
    stock: number;
    attributes: Record<string, string>;
  }[];
  category: { id: string; name: string; slug: string } | null;
  _count: { reviews: number };
}

export interface ProductsQuery {
  page?: number;
  limit?: number;
  categoryId?: string;
  minPrice?: number;
  maxPrice?: number;
  search?: string;
  featured?: boolean;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: { total: number; page: number; limit: number; pages: number };
}

export const productsApi = {
  getAll: (params?: ProductsQuery) =>
    apiClient.get<PaginatedResponse<Product>>('/products', { params }).then((r) => r.data),

  getFeatured: () =>
    apiClient.get<Product[]>('/products/featured').then((r) => r.data),

  getBySlug: (slug: string) =>
    apiClient.get<Product>(`/products/${slug}`).then((r) => r.data),

  getRelated: (categoryId: string, excludeSlug: string) =>
    apiClient
      .get<PaginatedResponse<Product>>('/products', {
        params: { categoryId, limit: 6, page: 1 },
      })
      .then((r) => r.data.data.filter((p) => p.slug !== excludeSlug).slice(0, 4)),
};
