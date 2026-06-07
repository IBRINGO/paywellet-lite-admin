import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { RoleType } from '@/types';

interface AuthState {
  isAuthenticated: boolean;
  accessToken: string;
  refreshToken: string;
  userId: string;
  role: RoleType;
  setTokens: (accessToken: string, refreshToken: string) => void;
  setAuth: (userId: string, role: RoleType) => void;
  logout: () => void;
}

export const authStore = create<AuthState>()(
  persist(
    (set) => ({
      isAuthenticated: false,
      accessToken: '',
      refreshToken: '',
      userId: '',
      role: 'CUSTOMER',
      setTokens: (accessToken, refreshToken) => set({ accessToken, refreshToken }),
      setAuth: (userId, role) => set({ isAuthenticated: true, userId, role }),
      logout: () => set({
        isAuthenticated: false,
        accessToken: '',
        refreshToken: '',
        userId: '',
        role: 'CUSTOMER',
      }),
    }),
    {
      name: 'auth-storage',
    }
  )
);
