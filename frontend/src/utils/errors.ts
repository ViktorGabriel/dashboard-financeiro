import { isAxiosError } from 'axios';

/** Extrai uma mensagem amigável de um erro desconhecido (resposta da API, erro de rede, etc.). */
export function getErrorMessage(error: unknown, fallback: string): string {
  if (isAxiosError<{ message?: unknown }>(error)) {
    const apiMessage = error.response?.data?.message;
    if (typeof apiMessage === 'string' && apiMessage.trim()) return apiMessage;
    if (!error.response) return 'Não foi possível conectar ao servidor. Verifique sua conexão.';
  }
  return fallback;
}
