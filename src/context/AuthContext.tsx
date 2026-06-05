import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { Role, User } from '../models/types';
import * as authService from '../services/authService';
import { ensureSeeded } from '../services/dataService';

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string, role: Role) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      await authService.seedDemoAccounts();
      await ensureSeeded();
      const current = await authService.getCurrentUser();
      setUser(current);
      setLoading(false);
    })();
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      loading,
      login: async (email, password) => {
        const u = await authService.login(email, password);
        setUser(u);
      },
      register: async (name, email, password, role) => {
        const u = await authService.register(name, email, password, role);
        setUser(u);
      },
      logout: async () => {
        await authService.logout();
        setUser(null);
      },
    }),
    [user, loading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
