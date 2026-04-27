import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { User } from './types';
import { authAPI } from './api';
import { getErrorMessage } from './axios';

interface AuthState {
  user: User | null;
  accessToken: string | null;
  refreshToken: string | null;
  isLoading: boolean;
  error: string | null;
  isAuthenticated: boolean;

  login: (email: string, password: string) => Promise<void>;
  register: (data: Record<string, string>) => Promise<void>;
  logout: () => Promise<void>;
  loadUser: () => Promise<void>;
  updateUser: (user: Partial<User>) => void;
  clearError: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      accessToken: null,
      refreshToken: null,
      isLoading: false,
      error: null,
      isAuthenticated: false,

      login: async (email, password) => {
        set({ isLoading: true, error: null });
        try {
          const { data } = await authAPI.login(email, password);
          localStorage.setItem('access_token', data.access);
          localStorage.setItem('refresh_token', data.refresh);
          document.cookie = `access_token=${data.access}; path=/; max-age=86400; SameSite=Lax`;
          document.cookie = `user_role=${data.user.role}; path=/; max-age=86400; SameSite=Lax`;
          set({
            user: data.user,
            accessToken: data.access,
            refreshToken: data.refresh,
            isAuthenticated: true,
            isLoading: false,
          });
        } catch (err) {
          set({ error: getErrorMessage(err), isLoading: false });
          throw err;
        }
      },

      register: async (data) => {
        set({ isLoading: true, error: null });
        try {
          const { data: res } = await authAPI.register(data);
          localStorage.setItem('access_token', res.access);
          localStorage.setItem('refresh_token', res.refresh);
          document.cookie = `access_token=${res.access}; path=/; max-age=86400; SameSite=Lax`;
          document.cookie = `user_role=${res.user.role}; path=/; max-age=86400; SameSite=Lax`;
          set({
            user: res.user,
            accessToken: res.access,
            refreshToken: res.refresh,
            isAuthenticated: true,
            isLoading: false,
          });
        } catch (err) {
          set({ error: getErrorMessage(err), isLoading: false });
          throw err;
        }
      },

      logout: async () => {
        const { refreshToken } = get();
        try {
          if (refreshToken) await authAPI.logout(refreshToken);
        } catch { /* ignore */ }
        localStorage.removeItem('access_token');
        localStorage.removeItem('refresh_token');
        document.cookie = 'access_token=; path=/; max-age=0';
        document.cookie = 'user_role=; path=/; max-age=0';
        set({ user: null, accessToken: null, refreshToken: null, isAuthenticated: false });
      },

      loadUser: async () => {
        const token = localStorage.getItem('access_token');
        if (!token) { set({ isLoading: false }); return; }
        set({ isLoading: true });
        try {
          const { data } = await authAPI.getProfile();
          set({ user: data, isAuthenticated: true, isLoading: false });
        } catch {
          localStorage.removeItem('access_token');
          localStorage.removeItem('refresh_token');
          set({ user: null, isAuthenticated: false, isLoading: false });
        }
      },

      updateUser: (user) => set((s) => ({ user: { ...s.user!, ...user } })),
      clearError: () => set({ error: null }),
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({
        user: state.user,
        accessToken: state.accessToken,
        refreshToken: state.refreshToken,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);
