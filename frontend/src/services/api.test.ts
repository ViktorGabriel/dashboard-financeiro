import { AxiosError, type AxiosAdapter, type InternalAxiosRequestConfig } from 'axios';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { api, setUnauthorizedHandler } from './api';
import { saveSession } from './session';

function respondWith(status: number): { adapter: AxiosAdapter; seen: InternalAxiosRequestConfig[] } {
  const seen: InternalAxiosRequestConfig[] = [];
  const adapter: AxiosAdapter = async (config) => {
    seen.push(config);
    const response = { data: {}, status, statusText: '', headers: {}, config };
    if (status >= 400) throw new AxiosError('fail', String(status), config, null, response);
    return response;
  };
  return { adapter, seen };
}

describe('api (interceptors)', () => {
  const originalAdapter = api.defaults.adapter;
  afterEach(() => {
    api.defaults.adapter = originalAdapter;
    setUnauthorizedHandler(null);
  });

  it('envia o token salvo no cabeçalho Authorization', async () => {
    saveSession('meu-token', { id: '1', name: 'A', email: 'a@a.com' });
    const { adapter, seen } = respondWith(200);
    api.defaults.adapter = adapter;

    await api.get('/summary');

    expect(seen[0].headers.Authorization).toBe('Bearer meu-token');
  });

  it('não envia Authorization sem sessão', async () => {
    const { adapter, seen } = respondWith(200);
    api.defaults.adapter = adapter;
    await api.get('/health');
    expect(seen[0].headers.Authorization).toBeUndefined();
  });

  it('chama o handler de não autorizado em 401 de rota protegida', async () => {
    const handler = vi.fn<() => void>();
    setUnauthorizedHandler(handler);
    api.defaults.adapter = respondWith(401).adapter;

    await expect(api.get('/summary')).rejects.toBeInstanceOf(AxiosError);
    expect(handler).toHaveBeenCalledOnce();
  });

  it('não dispara o handler em 401 de login (credenciais erradas)', async () => {
    const handler = vi.fn<() => void>();
    setUnauthorizedHandler(handler);
    api.defaults.adapter = respondWith(401).adapter;

    await expect(api.post('/auth/login', {})).rejects.toBeInstanceOf(AxiosError);
    expect(handler).not.toHaveBeenCalled();
  });

  it('não dispara o handler para outros erros', async () => {
    const handler = vi.fn<() => void>();
    setUnauthorizedHandler(handler);
    api.defaults.adapter = respondWith(500).adapter;

    await expect(api.get('/summary')).rejects.toBeInstanceOf(AxiosError);
    expect(handler).not.toHaveBeenCalled();
  });
});
