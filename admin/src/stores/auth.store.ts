import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { api } from '@/lib/api';

interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: 'SUPER_ADMIN' | 'MANAGER' | 'ATTENDANT';
}

interface AuthState {
  user: AdminUser | null;
  token: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  setTokens: (access: string, refresh: string) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      refreshToken: null,
      isAuthenticated: false,

      setTokens: (token, refreshToken) => {
        localStorage.setItem('admin_token', token);
        set({ token, refreshToken });
      },

      login: async (email, password) => {
        const res = await api.post<{ data: { accessToken: string; refreshToken: string; user: AdminUser } }>(
          '/auth/admin/login',
          { email, password },
        );
        localStorage.setItem('admin_token', res.data.accessToken);
        set({
          token: res.data.accessToken,
          refreshToken: res.data.refreshToken,
          user: res.data.user,
          isAuthenticated: true,
        });
      },

      logout: () => {
        localStorage.removeItem('admin_token');
        set({ user: null, token: null, refreshToken: null, isAuthenticated: false });
      },
    }),
    {
      name: 'vetshow-admin-auth',
      partialize: (state) => ({ user: state.user, refreshToken: state.refreshToken, isAuthenticated: state.isAuthenticated }),
    },
  ),
);
