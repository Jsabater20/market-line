import { apiClient } from './client';
import type { PaginatedResponse } from './products';

export type OrderStatus =
  | 'PENDING'
  | 'PAID'
  | 'PROCESSING'
  | 'SHIPPED'
  | 'DELIVERED'
  | 'CANCELLED'
  | 'REFUNDED';

export interface OrderItem {
  id: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  productSnapshot: { name: string; slug: string; attributes: Record<string, string> };
}

export interface Order {
  id: string;
  status: OrderStatus;
  subtotal: number;
  discount: number;
  total: number;
  notes: string | null;
  createdAt: string;
  items: OrderItem[];
  address: {
    street: string;
    city: string;
    state: string;
    country: string;
    zipCode: string;
  };
  coupon: { code: string; discountType: string; discountValue: number } | null;
  payment: { provider: string; status: string; amount: number } | null;
}

export interface CreateOrderInput {
  addressId: string;
  couponCode?: string;
  shippingCost?: number;
  notes?: string;
}

export const ordersApi = {
  getAll: (params?: { page?: number; limit?: number; status?: OrderStatus }) =>
    apiClient.get<PaginatedResponse<Order>>('/orders', { params }).then((r) => r.data),

  getById: (id: string) =>
    apiClient.get<Order>(`/orders/${id}`).then((r) => r.data),

  create: (data: CreateOrderInput) =>
    apiClient.post<Order>('/orders', data).then((r) => r.data),
};
