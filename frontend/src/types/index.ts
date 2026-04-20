export type { Product, CartItem, Cart, Order, OrderItem, OrderStatus, Category, Review, Address, Profile, AuthResponse } from '../lib/api';

export type Role = 'CUSTOMER' | 'ADMIN' | 'SUPER_ADMIN';

export interface ApiError {
  message: string;
  errors?: Record<string, string[]>;
}
