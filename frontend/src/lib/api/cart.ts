import { apiClient } from './client';

export interface CartItem {
  id: string;
  quantity: number;
  variantId: string;
  variant: {
    id: string;
    sku: string;
    price: number;
    stock: number;
    attributes: Record<string, string>;
    product: {
      id: string;
      name: string;
      slug: string;
      images: { url: string; altText: string | null }[];
    };
  };
}

export interface Cart {
  id: string;
  items: CartItem[];
  total: number;
}

export const cartApi = {
  get: () =>
    apiClient.get<Cart>('/cart').then((r) => r.data),

  addItem: (variantId: string, quantity: number) =>
    apiClient.post<Cart>('/cart', { variantId, quantity }).then((r) => r.data),

  updateItem: (variantId: string, quantity: number) =>
    apiClient.patch<Cart>(`/cart/${variantId}`, { quantity }).then((r) => r.data),

  removeItem: (variantId: string) =>
    apiClient.delete<Cart>(`/cart/${variantId}`).then((r) => r.data),

  clear: () =>
    apiClient.delete('/cart').then((r) => r.data),
};
