'use client';

import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { clearAuthSession, getPersistedAuth, persistAuthSession } from '@/lib/auth';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const auth = getPersistedAuth();

    if (auth?.token) {
      setToken(auth.token);
      setUser(auth.user);
    }

    setIsLoading(false);
  }, []);

  const login = (authData, rememberMe = false) => {
    persistAuthSession(authData, rememberMe);
    setToken(authData.token);
    setUser(authData.user);
  };

  const logout = () => {
    clearAuthSession();
    setToken(null);
    setUser(null);
  };

  const value = useMemo(
    () => ({
      user,
      token,
      isLoading,
      isAuthenticated: Boolean(token),
      login,
      logout,
    }),
    [user, token, isLoading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }

  return context;
}
