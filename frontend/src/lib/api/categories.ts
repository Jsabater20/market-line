import { apiClient } from './client';

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  imageUrl: string | null;
  parentId: string | null;
  children: Omit<Category, 'children'>[];
}

export const categoriesApi = {
  getAll: () =>
    apiClient.get<Category[]>('/categories').then((r) => r.data),

  getBySlug: (slug: string) =>
    apiClient.get<Category>(`/categories/${slug}`).then((r) => r.data),
};
