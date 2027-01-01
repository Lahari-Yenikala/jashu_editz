import { create } from 'zustand';
import { apiRequest } from '@/services/api';
import type { UserDTO } from '@shared/types/index';

interface AuthState {
  user: UserDTO | null;
  loading: boolean;
  initialized: boolean;
  fetchMe: () => Promise<void>;
  login: (email: string, password: string) => Promise<UserDTO>;
  register: (
    fullName: string,
    email: string,
    password: string,
    confirmPassword: string
  ) => Promise<{
    user: UserDTO;
    emailSent: boolean;
    requiresEmailConfig?: boolean;
    message: string;
    devVerificationToken?: string;
  }>;
  logout: () => Promise<void>;
  setUser: (user: UserDTO | null) => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  loading: false,
  initialized: false,

  setUser: (user) => set({ user }),

  fetchMe: async () => {
    set({ loading: true });
    try {
      const data = await apiRequest<{ user: UserDTO }>('/api/auth/me');
      set({ user: data.user, loading: false, initialized: true });
    } catch {
      set({ user: null, loading: false, initialized: true });
    }
  },

  login: async (email, password) => {
    const data = await apiRequest<{ user: UserDTO }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    set({ user: data.user, initialized: true });
    return data.user;
  },

  register: async (fullName, email, password, confirmPassword) => {
    const data = await apiRequest<{
      user: UserDTO;
      emailSent: boolean;
      requiresEmailConfig?: boolean;
      message: string;
      devVerificationToken?: string;
    }>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({ fullName, email, password, confirmPassword }),
    });
    set({ user: data.user, initialized: true });
    return data;
  },

  logout: async () => {
    await apiRequest('/api/auth/logout', { method: 'POST' });
    set({ user: null });
  },
}));
