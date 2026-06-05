import { create } from 'zustand';
import { mobileApi } from '../services/api';

interface ClientUser {
  id: string;
  name: string;
  email: string;
}

interface AuthState {
  user: ClientUser | null;
  token: string | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  token: null,
  isAuthenticated: false,

  login: async (email: string, password: string) => {
    const res = await mobileApi.post<{ data: { accessToken: string; user: ClientUser } }>(
      '/auth/client/login',
      { email, password },
    );
    mobileApi.setToken(res.data.accessToken);
    set({ token: res.data.accessToken, user: res.data.user, isAuthenticated: true });
  },

  logout: () => {
    mobileApi.setToken(null);
    set({ user: null, token: null, isAuthenticated: false });
  },
}));
