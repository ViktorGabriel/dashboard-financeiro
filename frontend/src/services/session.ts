import { isAuthUser, type AuthUser } from '../types/auth';

const TOKEN_KEY = '@dashboard:token';
const USER_KEY = '@dashboard:user';

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

/** Lê o usuário salvo, descartando a sessão se os dados estiverem ausentes ou corrompidos. */
export function getStoredUser(): AuthUser | null {
  const token = getToken();
  const raw = localStorage.getItem(USER_KEY);
  if (!token || !raw) return null;

  try {
    const parsed: unknown = JSON.parse(raw);
    if (isAuthUser(parsed)) return parsed;
  } catch {
    // JSON inválido: cai no clearSession abaixo
  }
  clearSession();
  return null;
}

export function saveSession(token: string, user: AuthUser): void {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify({ id: user.id, name: user.name, email: user.email }));
}

export function clearSession(): void {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}
