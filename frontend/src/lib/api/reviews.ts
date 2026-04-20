import { apiClient } from './client';
import type { PaginatedResponse } from './products';

export interface Review {
  id: string;
  rating: number;
  comment: string | null;
  createdAt: string;
  user: { profile: { firstName: string; lastName: string; avatar: string | null } | null };
}

export const reviewsApi = {
  getByProduct: (productId: string, params?: { page?: number; limit?: number }) =>
    apiClient
      .get<PaginatedResponse<Review>>(`/reviews/product/${productId}`, { params })
      .then((r) => r.data),

  create: (productId: string, data: { rating: number; comment?: string }) =>
    apiClient.post<Review>('/reviews', { productId, ...data }).then((r) => r.data),

  delete: (reviewId: string) =>
    apiClient.delete(`/reviews/${reviewId}`),
};
