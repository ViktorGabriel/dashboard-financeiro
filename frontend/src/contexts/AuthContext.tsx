import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { setUnauthorizedHandler } from '../services/api';
import { loginRequest, registerRequest } from '../services/authService';
import { clearSession, getStoredUser, saveSession } from '../services/session';
import type { AuthUser } from '../types/auth';
import { AuthContext, type AuthContextValue } from './auth-context';

export function AuthProvider({ children }: { children: ReactNode }) {
  // Inicialização preguiçosa: lê a sessão uma única vez, sem setState em efeito.
  const [user, setUser] = useState<AuthUser | null>(getStoredUser);

  const logout = useCallback(() => {
    clearSession();
    setUser(null);
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const { token, user: authenticated } = await loginRequest(email, password);
    saveSession(token, authenticated);
    setUser(authenticated);
  }, []);

  const register = useCallback(async (name: string, email: string, password: string) => {
    await registerRequest(name, email, password);
    await login(email, password);
  }, [login]);

  // Token expirado ou inválido em qualquer rota protegida encerra a sessão.
  useEffect(() => {
    setUnauthorizedHandler(logout);
    return () => setUnauthorizedHandler(null);
  }, [logout]);

  const value = useMemo<AuthContextValue>(
    () => ({ user, isAuthenticated: user !== null, login, register, logout }),
    [user, login, register, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
