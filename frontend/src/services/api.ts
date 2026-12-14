import axios, { isAxiosError } from 'axios';
import { getToken } from './session';

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? 'http://localhost:3000',
  timeout: 15_000,
});

let unauthorizedHandler: (() => void) | null = null;

/** Registra a ação executada quando uma rota protegida responde 401 (token expirado/inválido). */
export function setUnauthorizedHandler(handler: (() => void) | null): void {
  unauthorizedHandler = handler;
}

api.interceptors.request.use((config) => {
  const token = getToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(undefined, (error: unknown) => {
  if (isAxiosError(error) && error.response?.status === 401 && !error.config?.url?.startsWith('/auth')) {
    unauthorizedHandler?.();
  }
  return Promise.reject(error);
});
