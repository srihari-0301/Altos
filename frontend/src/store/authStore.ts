import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { authLogin, authRegister, authMe } from '../api/endpoints';

interface User {
  id: number;
  email: string;
  full_name: string;
}

interface AuthState {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  error: string | null;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, full_name: string) => Promise<void>;
  logout: () => void;
  fetchMe: () => Promise<void>;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isLoading: false,
      error: null,

      login: async (email, password) => {
        set({ isLoading: true, error: null });
        try {
          const res = await authLogin(email, password);
          const { access_token, user } = res.data;
          localStorage.setItem('altos_token', access_token);
          set({ token: access_token, user, isLoading: false });
        } catch (err: unknown) {
          const msg = (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail || 'Login failed';
          set({ error: msg, isLoading: false });
          throw err;
        }
      },

      register: async (email, password, full_name) => {
        set({ isLoading: true, error: null });
        try {
          const res = await authRegister(email, password, full_name);
          const { access_token, user } = res.data;
          localStorage.setItem('altos_token', access_token);
          set({ token: access_token, user, isLoading: false });
        } catch (err: unknown) {
          const msg = (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail || 'Registration failed';
          set({ error: msg, isLoading: false });
          throw err;
        }
      },

      logout: () => {
        localStorage.removeItem('altos_token');
        set({ user: null, token: null });
      },

      fetchMe: async () => {
        const token = get().token || localStorage.getItem('altos_token');
        if (!token) return;
        try {
          const res = await authMe();
          set({ user: res.data });
        } catch {
          set({ user: null, token: null });
          localStorage.removeItem('altos_token');
        }
      },
    }),
    { name: 'altos-auth', partialize: (s) => ({ token: s.token, user: s.user }) }
  )
);
