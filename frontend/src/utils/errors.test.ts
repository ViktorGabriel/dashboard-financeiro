import { AxiosError, AxiosHeaders } from 'axios';
import { describe, expect, it } from 'vitest';
import { getErrorMessage } from './errors';

function axiosErrorWith(status: number, data: unknown) {
  const config = { headers: new AxiosHeaders() };
  return new AxiosError('fail', 'ERR', config, null, { status, statusText: '', headers: {}, config, data });
}

describe('getErrorMessage', () => {
  it('usa a mensagem enviada pela API', () => {
    expect(getErrorMessage(axiosErrorWith(400, { message: 'Valor inválido' }), 'fallback')).toBe('Valor inválido');
  });

  it('usa o fallback quando a API não envia mensagem', () => {
    expect(getErrorMessage(axiosErrorWith(500, {}), 'fallback')).toBe('fallback');
    expect(getErrorMessage(axiosErrorWith(500, { message: 42 }), 'fallback')).toBe('fallback');
  });

  it('informa erro de conexão quando não há resposta', () => {
    expect(getErrorMessage(new AxiosError('Network Error'), 'fallback')).toMatch(/conectar ao servidor/);
  });

  it('usa o fallback para erros que não são do axios', () => {
    expect(getErrorMessage(new Error('x'), 'fallback')).toBe('fallback');
    expect(getErrorMessage('string', 'fallback')).toBe('fallback');
  });
});
