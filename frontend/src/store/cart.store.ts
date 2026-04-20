import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Cart, CartItem } from '../lib/api/cart';

interface CartState {
  items: CartItem[];
  total: number;
  itemCount: number;
  isLoading: boolean;
  setCart: (cart: Cart) => void;
  clearCart: () => void;
  setLoading: (loading: boolean) => void;
}

export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      total: 0,
      itemCount: 0,
      isLoading: false,

      setCart: (cart: Cart) =>
        set({
          items: cart.items,
          total: cart.total,
          itemCount: cart.items.reduce((acc, item) => acc + item.quantity, 0),
        }),

      clearCart: () =>
        set({ items: [], total: 0, itemCount: 0 }),

      setLoading: (loading: boolean) =>
        set({ isLoading: loading }),
    }),
    {
      name: 'cart-store',
      partialize: (state) => ({
        items: state.items,
        total: state.total,
        itemCount: state.itemCount,
      }),
    }
  )
);
