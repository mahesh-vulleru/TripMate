import { useMemo } from 'react';
import { useAuthStore } from '@/store/authStore';

interface JwtPayload {
  sub: string;
  email: string;
  role: string;
  isDemo?: boolean;
  exp?: number;
  iat?: number;
}

function decodeJwt(token: string): JwtPayload | null {
  try {
    const base64Url = token.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );
    return JSON.parse(jsonPayload);
  } catch {
    return null;
  }
}

export interface DemoGuard {
  isDemoMode: boolean;
  demoExpiresAt: Date | null;
  remainingSeconds: number;
  demoRole: string | null;
  guardDemoAction: (actionLabel: string, callback?: () => void) => void;
  formatRemainingTime: () => string;
}

export function useDemoGuard(): DemoGuard {
  const { user, token } = useAuthStore();

  const jwtPayload = useMemo(() => {
    if (!token) return null;
    return decodeJwt(token);
  }, [token]);

  const isDemoMode = Boolean(user?.isDemo ?? jwtPayload?.isDemo);
  const demoExpiresAt = useMemo(() => {
    if (!isDemoMode || !jwtPayload?.exp) return null;
    return new Date(jwtPayload.exp * 1000);
  }, [isDemoMode, jwtPayload?.exp]);

  const remainingSeconds = useMemo(() => {
    if (!demoExpiresAt) return 0;
    const diff = Math.max(0, Math.floor((demoExpiresAt.getTime() - Date.now()) / 1000));
    return diff;
  }, [demoExpiresAt]);

  const demoRole = useMemo(() => {
    if (!isDemoMode) return null;
    return user?.role ?? jwtPayload?.role ?? 'content_manager';
  }, [isDemoMode, user?.role, jwtPayload?.role]);

  const guardDemoAction = (actionLabel: string, callback?: () => void) => {
    if (isDemoMode) {
      console.info(
        `Demo Mode: '${actionLabel}' is simulated in-memory and won't modify production data`
      );
    }
    if (callback) {
      callback();
    }
  };

  const formatRemainingTime = () => {
    if (!demoExpiresAt || remainingSeconds <= 0) return 'Expired';
    const hours = Math.floor(remainingSeconds / 3600);
    const minutes = Math.floor((remainingSeconds % 3600) / 60);
    const seconds = remainingSeconds % 60;
    if (hours > 0) return `${hours}h ${minutes}m`;
    if (minutes > 0) return `${minutes}m ${seconds}s`;
    return `${seconds}s`;
  };

  return {
    isDemoMode,
    demoExpiresAt,
    remainingSeconds,
    demoRole,
    guardDemoAction,
    formatRemainingTime,
  };
}