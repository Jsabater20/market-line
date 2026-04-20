import { apiClient } from './client';
import type { PaginatedResponse, Product } from './products';
import type { Order, OrderStatus } from './orders';
import type { Category } from './categories';

export interface AdminCategoryInput {
  name: string;
  slug: string;
  description?: string;
  imageUrl?: string;
  parentId?: string | null;
}

export interface AdminUser {
  id: string;
  email: string;
  role: 'CUSTOMER' | 'ADMIN' | 'SUPER_ADMIN';
  isActive: boolean;
  createdAt: string;
  profile: { firstName: string; lastName: string } | null;
}

export interface AdminProductInput {
  name: string;
  slug: string;
  description: string;
  categoryId: string;
  price?: number;
  comparePrice?: number | null;
  isActive?: boolean;
  isFeatured?: boolean;
  images?: { url: string; altText?: string; position?: number }[];
  variants?: { sku: string; price: number; stock: number; attributes: Record<string, string> }[];
}

export interface DashboardStats {
  totalUsers: number;
  newUsersThisMonth: number;
  totalOrders: number;
  revenueThisMonth: number;
  revenueLastMonth: number;
  revenueGrowth: number;
  pendingOrders: number;
  lowStockVariants: {
    id: string;
    sku: string;
    stock: number;
    attributes: Record<string, string>;
    product: { name: string; slug: string };
  }[];
  recentOrders: Order[];
  salesByDay: { date: string; revenue: number }[];
  topProducts: { name: string; unitsSold: number }[];
}

export const adminApi = {
  getDashboard: () =>
    apiClient.get<DashboardStats>('/admin/dashboard').then((r) => r.data),

  getOrders: (params?: { page?: number; limit?: number; status?: OrderStatus }) =>
    apiClient
      .get<PaginatedResponse<Order & { user: { email: string; profile: { firstName: string; lastName: string } | null } }>>('/admin/orders', { params })
      .then((r) => r.data),

  updateOrderStatus: (orderId: string, status: OrderStatus) =>
    apiClient.patch(`/admin/orders/${orderId}/status`, { status }).then((r) => r.data),

  // Products
  getAdminProducts: (params?: { page?: number; limit?: number; search?: string }) =>
    apiClient
      .get<PaginatedResponse<Product>>('/products', { params: { ...params, limit: params?.limit ?? 20, includeInactive: true } })
      .then((r) => r.data),

  createProduct: (data: AdminProductInput) =>
    apiClient.post<Product>('/products', data).then((r) => r.data),

  updateProduct: (id: string, data: Partial<AdminProductInput>) =>
    apiClient.patch<Product>(`/products/${id}`, data).then((r) => r.data),

  deleteProduct: (id: string) =>
    apiClient.delete(`/products/${id}`).then((r) => r.data),

  updateVariant: (productId: string, variantId: string, data: { stock?: number; price?: number }) =>
    apiClient.patch(`/products/${productId}/variants/${variantId}`, data).then((r) => r.data),

  addVariant: (productId: string, data: { sku: string; price: number; stock: number; attributes: Record<string, string> }) =>
    apiClient.post(`/products/${productId}/variants`, data).then((r) => r.data),

  deleteVariant: (productId: string, variantId: string) =>
    apiClient.delete(`/products/${productId}/variants/${variantId}`).then((r) => r.data),

  // Users
  getUsers: () =>
    apiClient
      .get<AdminUser[]>('/users')
      .then((r) => r.data),

  // Categories
  createCategory: (data: AdminCategoryInput) =>
    apiClient.post<Category>('/categories', data).then((r) => r.data),

  updateCategory: (id: string, data: Partial<AdminCategoryInput>) =>
    apiClient.patch<Category>(`/categories/${id}`, data).then((r) => r.data),

  deleteCategory: (id: string) =>
    apiClient.delete(`/categories/${id}`).then((r) => r.data),
};
