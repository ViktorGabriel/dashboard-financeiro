import { describe, expect, it } from 'vitest';
import { clearSession, getStoredUser, getToken, saveSession } from './session';

const user = { id: 'u1', name: 'Ana', email: 'ana@email.com' };

describe('session', () => {
  it('salva e recupera token e usuário (apenas campos públicos)', () => {
    saveSession('jwt-token', { ...user, password: 'nunca' } as typeof user);
    expect(getToken()).toBe('jwt-token');
    expect(getStoredUser()).toEqual(user);
    expect(localStorage.getItem('@dashboard:user')).not.toContain('nunca');
  });

  it('retorna null sem sessão', () => {
    expect(getStoredUser()).toBeNull();
  });

  it('descarta usuário sem token', () => {
    localStorage.setItem('@dashboard:user', JSON.stringify(user));
    expect(getStoredUser()).toBeNull();
  });

  it.each(['{json inválido', JSON.stringify({ id: 1 }), 'null'])('limpa sessão corrompida: %s', (raw) => {
    localStorage.setItem('@dashboard:token', 't');
    localStorage.setItem('@dashboard:user', raw);
    expect(getStoredUser()).toBeNull();
    expect(getToken()).toBeNull();
  });

  it('clearSession remove tudo', () => {
    saveSession('t', user);
    clearSession();
    expect(getToken()).toBeNull();
    expect(getStoredUser()).toBeNull();
  });
});
