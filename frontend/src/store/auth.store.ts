import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { authApi } from '../lib/api/auth';
import type { AuthResponse } from '../lib/api/auth';

type User = AuthResponse['user'];

interface AuthState {
  user: User | null;
  accessToken: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
  setAuth: (data: AuthResponse) => void;
  clearAuth: () => void;
  hydrate: () => Promise<void>;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      accessToken: null,
      refreshToken: null,
      isAuthenticated: false,

      setAuth: (data: AuthResponse) => {
        if (typeof window !== 'undefined') {
          localStorage.setItem('access_token', data.accessToken);
          localStorage.setItem('refresh_token', data.refreshToken);
          // Lightweight cookie readable by Edge middleware (non-httpOnly)
          document.cookie = `ml_role=${data.user.role}; path=/; max-age=${7 * 24 * 60 * 60}; SameSite=Lax`;
        }
        set({
          user: data.user,
          accessToken: data.accessToken,
          refreshToken: data.refreshToken,
          isAuthenticated: true,
        });
      },

      clearAuth: () => {
        if (typeof window !== 'undefined') {
          localStorage.removeItem('access_token');
          localStorage.removeItem('refresh_token');
          document.cookie = 'ml_role=; path=/; max-age=0; SameSite=Lax';
        }
        set({ user: null, accessToken: null, refreshToken: null, isAuthenticated: false });
      },

      hydrate: async () => {
        const token = typeof window !== 'undefined'
          ? localStorage.getItem('access_token')
          : null;
        if (!token) return;

        try {
          const user = await authApi.me();
          set({ user, isAuthenticated: true });
        } catch {
          get().clearAuth();
        }
      },
    }),
    {
      name: 'auth-store',
      partialize: (state) => ({
        user: state.user,
        accessToken: state.accessToken,
        refreshToken: state.refreshToken,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);
