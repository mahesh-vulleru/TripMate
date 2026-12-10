import { create } from 'zustand';
import { apiClient, type ApiSuccessResponse, getApiErrorMessage } from '@/lib/api';

export type DemoRole =
  | 'user'
  | 'admin'
  | 'hotel_partner'
  | 'transport_partner'
  | 'travel_agent'
  | 'customer_support'
  | 'content_manager';

export type UserRole = DemoRole | 'partner';

export function getDashboardPathForRole(role: UserRole): string {
  switch (role) {
    case 'admin':
      return '/admin';
    case 'hotel_partner':
    case 'partner':
      return '/partner/hotel';
    case 'transport_partner':
      return '/partner/transport';
    case 'travel_agent':
      return '/agent';
    case 'customer_support':
      return '/support';
    case 'content_manager':
      return '/content';
    case 'user':
    default:
      return '/dashboard';
  }
}

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatarUrl: string | null;
  isActive: boolean;
  isDemo?: boolean;
  createdAt: string;
}

interface AuthResponseData {
  user: AuthUser;
  token: string;
}

interface AuthState {
  user: AuthUser | null;
  token: string | null;
  isLoading: boolean;
  isInitialized: boolean;
  error: string | null;
  initialize: () => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  demoLogin: (role: DemoRole) => Promise<void>;
  register: (payload: {
    name: string;
    email: string;
    password: string;
    role?: 'user' | 'partner';
  }) => Promise<void>;
  logout: () => Promise<void>;
  clearError: () => void;
}

const TOKEN_KEY = 'tripmate_token';

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  token: localStorage.getItem(TOKEN_KEY),
  isLoading: false,
  isInitialized: false,
  error: null,

  initialize: async () => {
    const token = localStorage.getItem(TOKEN_KEY);
    if (!token) {
      set({ user: null, token: null, isInitialized: true });
      return;
    }

    try {
      const res = await apiClient.get<ApiSuccessResponse<{ user: AuthUser }>>('/auth/me');
      set({ user: res.data.data.user, token, isInitialized: true });
    } catch {
      localStorage.removeItem(TOKEN_KEY);
      set({ user: null, token: null, isInitialized: true });
    }
  },

  login: async (email, password) => {
    set({ isLoading: true, error: null });
    try {
      const res = await apiClient.post<ApiSuccessResponse<AuthResponseData>>('/auth/login', {
        email,
        password,
      });
      const { user, token } = res.data.data;
      localStorage.setItem(TOKEN_KEY, token);
      set({ user, token, isLoading: false });
    } catch (err) {
      const message = getApiErrorMessage(err, 'Login failed');
      set({ error: message, isLoading: false });
      throw err;
    }
  },

  demoLogin: async (role) => {
    set({ isLoading: true, error: null });
    try {
      const res = await apiClient.post<ApiSuccessResponse<AuthResponseData>>('/auth/demo-login', {
        role,
      });
      const { user, token } = res.data.data;
      localStorage.setItem(TOKEN_KEY, token);
      set({ user, token, isLoading: false });
    } catch (err) {
      const message = getApiErrorMessage(err, 'Demo login failed');
      set({ error: message, isLoading: false });
      throw err;
    }
  },

  register: async (payload) => {
    set({ isLoading: true, error: null });
    try {
      const res = await apiClient.post<ApiSuccessResponse<AuthResponseData>>(
        '/auth/register',
        payload
      );
      const { user, token } = res.data.data;
      localStorage.setItem(TOKEN_KEY, token);
      set({ user, token, isLoading: false });
    } catch (err) {
      const message = getApiErrorMessage(err, 'Registration failed');
      set({ error: message, isLoading: false });
      throw err;
    }
  },

  logout: async () => {
    try {
      await apiClient.post('/auth/logout');
    } catch {
      // Clear local session even if server logout fails
    } finally {
      localStorage.removeItem(TOKEN_KEY);
      set({ user: null, token: null, error: null });
    }
  },

  clearError: () => set({ error: null }),
}));
