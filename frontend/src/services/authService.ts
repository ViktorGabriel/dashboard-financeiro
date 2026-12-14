import type { AuthResponse } from '../types/auth';
import { api } from './api';

export async function loginRequest(email: string, password: string): Promise<AuthResponse> {
  const { data } = await api.post<AuthResponse>('/auth/login', { email, password });
  return data;
}

export async function registerRequest(name: string, email: string, password: string): Promise<void> {
  await api.post('/auth/register', { name, email, password });
}
