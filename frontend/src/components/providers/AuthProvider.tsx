'use client';

import { useEffect } from 'react';
import { useAuthStore } from '@/store';
import { useCartStore } from '@/store';
import { cartApi } from '@/lib/api';

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const hydrate = useAuthStore((s) => s.hydrate);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const setCart = useCartStore((s) => s.setCart);

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  // Sincronizar carrito del servidor cuando el usuario está autenticado
  useEffect(() => {
    if (!isAuthenticated) return;
    cartApi.get().then(setCart).catch(() => {});
  }, [isAuthenticated, setCart]);

  return <>{children}</>;
}
