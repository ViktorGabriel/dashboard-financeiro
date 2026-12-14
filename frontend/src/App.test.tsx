import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AxiosError, type AxiosAdapter, type AxiosResponse, type InternalAxiosRequestConfig } from 'axios';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from './App';
import { api } from './services/api';
import { mockElementSize, renderWithTheme } from './test/utils';
import type { Transaction } from './types/finance';

/**
 * Backend falso plugado como adapter do axios: exercita services, interceptors,
 * contexto de autenticação, hook de dados e componentes juntos.
 */
function createFakeBackend() {
  const users = new Map<string, { name: string; password: string }>();
  const transactions: Transaction[] = [];
  let tokenValid = true;

  const reply = (config: InternalAxiosRequestConfig, status: number, data: unknown): AxiosResponse => {
    const response = { data, status, statusText: '', headers: {}, config };
    if (status >= 400) throw new AxiosError('fail', String(status), config, null, response);
    return response;
  };

  const adapter: AxiosAdapter = async (config) => {
    const body = config.data ? JSON.parse(config.data as string) : {};
    const route = `${config.method?.toUpperCase()} ${config.url}`;

    if (route === 'POST /auth/register') {
      if (users.has(body.email)) return reply(config, 409, { message: 'E-mail já cadastrado.' });
      users.set(body.email, { name: body.name, password: body.password });
      return reply(config, 201, { id: 'u1', name: body.name, email: body.email });
    }
    if (route === 'POST /auth/login') {
      const user = users.get(body.email);
      if (!user || user.password !== body.password) return reply(config, 401, { message: 'Credenciais inválidas.' });
      return reply(config, 200, { token: 'jwt', user: { id: 'u1', name: user.name, email: body.email } });
    }

    if (config.headers.Authorization !== 'Bearer jwt' || !tokenValid) {
      return reply(config, 401, { message: 'Token inválido ou expirado.' });
    }

    const incomes = transactions.filter((t) => t.type === 'INCOME').reduce((s, t) => s + t.amount, 0);
    const expenses = transactions.filter((t) => t.type === 'EXPENSE').reduce((s, t) => s + t.amount, 0);

    switch (route) {
      case 'GET /summary': return reply(config, 200, { incomes, expenses, balance: incomes - expenses });
      case 'GET /dashboard/cash-flow': return reply(config, 200, transactions.length ? [{ period: '2026-12', incomes, expenses, balance: incomes - expenses }] : []);
      case 'GET /dashboard/categories': return reply(config, 200, []);
      case 'GET /transactions': return reply(config, 200, [...transactions]);
      case 'POST /transactions': {
        const created: Transaction = {
          id: String(transactions.length + 1), title: body.description, amount: body.amount,
          type: body.type, category: body.category, createdAt: '2026-12-14T12:00:00.000Z',
        };
        transactions.unshift(created);
        return reply(config, 201, created);
      }
      default: return reply(config, 404, { message: 'Rota não encontrada.' });
    }
  };

  return { adapter, users, expireToken: () => { tokenValid = false; } };
}

describe('<App /> (fluxo completo)', () => {
  const originalAdapter = api.defaults.adapter;
  let backend: ReturnType<typeof createFakeBackend>;

  beforeEach(() => {
    mockElementSize();
    backend = createFakeBackend();
    api.defaults.adapter = backend.adapter;
  });

  afterEach(() => {
    api.defaults.adapter = originalAdapter;
    vi.restoreAllMocks();
  });

  it('cadastro → dashboard → nova transação → logout', async () => {
    const user = userEvent.setup();
    renderWithTheme(<App />);

    await user.click(screen.getByRole('button', { name: 'Cadastre-se gratuitamente' }));
    await user.type(screen.getByLabelText('Nome Completo'), 'Ana Souza');
    await user.type(screen.getByLabelText('E-mail'), 'ana@email.com');
    await user.type(screen.getByLabelText('Senha'), 'segredo1');
    await user.click(screen.getByRole('button', { name: 'Criar Conta' }));

    expect(await screen.findByText('Ana Souza')).toBeInTheDocument();
    expect(await screen.findByText('Nenhuma transação encontrada')).toBeInTheDocument();
    expect(localStorage.getItem('@dashboard:token')).toBe('jwt');

    await user.click(screen.getByRole('button', { name: 'Nova Transação' }));
    await user.type(screen.getByLabelText('Descrição'), 'Salário');
    await user.click(screen.getByRole('button', { name: '+ Receita (Entrada)' }));
    await user.type(screen.getByLabelText('Valor (R$)'), '5.000,00');
    await user.click(screen.getByRole('button', { name: 'Salvar Transação' }));

    expect(await screen.findByRole('row', { name: /Salário/ })).toBeInTheDocument();
    await waitFor(() =>
      expect(screen.getByRole('article', { name: 'Saldo Total' }).textContent?.replace(/\s/g, ' ')).toContain('R$ 5.000,00'),
    );

    await user.click(screen.getByRole('button', { name: 'Sair da conta' }));
    expect(screen.getByRole('heading', { name: 'Dashboard Financeiro' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Entrar' })).toBeInTheDocument();
    expect(localStorage.getItem('@dashboard:token')).toBeNull();
  });

  it('mostra erro de credenciais inválidas no login', async () => {
    const user = userEvent.setup();
    renderWithTheme(<App />);

    await user.type(screen.getByLabelText('E-mail'), 'nao@existe.com');
    await user.type(screen.getByLabelText('Senha'), 'errada');
    await user.click(screen.getByRole('button', { name: 'Entrar' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Credenciais inválidas.');
    expect(screen.getByRole('button', { name: 'Entrar' })).toBeEnabled();
  });

  it('valida o tamanho mínimo da senha no cadastro sem chamar a API', async () => {
    const user = userEvent.setup();
    renderWithTheme(<App />);
    await user.click(screen.getByRole('button', { name: 'Cadastre-se gratuitamente' }));
    await user.type(screen.getByLabelText('Nome Completo'), 'Ana');
    await user.type(screen.getByLabelText('E-mail'), 'ana@email.com');
    await user.type(screen.getByLabelText('Senha'), '123');
    await user.click(screen.getByRole('button', { name: 'Criar Conta' }));

    expect(screen.getByRole('alert')).toHaveTextContent('A senha deve ter pelo menos 6 caracteres.');
    expect(backend.users.size).toBe(0);
  });

  it('restaura a sessão salva e volta ao login quando o token expira (401)', async () => {
    backend.users.set('ana@email.com', { name: 'Ana', password: 'segredo1' });
    localStorage.setItem('@dashboard:token', 'jwt');
    localStorage.setItem('@dashboard:user', JSON.stringify({ id: 'u1', name: 'Ana', email: 'ana@email.com' }));
    backend.expireToken();

    renderWithTheme(<App />);

    expect(await screen.findByRole('button', { name: 'Entrar' })).toBeInTheDocument();
    expect(localStorage.getItem('@dashboard:token')).toBeNull();
  });

  it('alterna e persiste o tema', async () => {
    const user = userEvent.setup();
    renderWithTheme(<App />);

    await user.click(screen.getByRole('button', { name: 'Mudar para modo escuro' }));
    expect(document.documentElement).toHaveClass('dark');
    expect(localStorage.getItem('theme')).toBe('dark');

    await user.click(screen.getByRole('button', { name: 'Mudar para modo claro' }));
    expect(document.documentElement).not.toHaveClass('dark');
  });
});
