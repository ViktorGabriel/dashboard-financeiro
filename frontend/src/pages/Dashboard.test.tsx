import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AuthProvider } from '../contexts/AuthContext';
import { saveSession } from '../services/session';
import { makeDashboardData, makeTransaction, mockElementSize, renderWithTheme } from '../test/utils';
import type { DashboardData, NewTransactionInput } from '../types/finance';
import { Dashboard } from './Dashboard';

function renderDashboard(
  loadData: () => Promise<DashboardData>,
  createTransaction = vi.fn<(input: NewTransactionInput) => Promise<unknown>>().mockResolvedValue({}),
) {
  saveSession('token', { id: 'u1', name: 'Ana Souza', email: 'ana@email.com' });
  renderWithTheme(
    <AuthProvider>
      <Dashboard loadData={loadData} createTransaction={createTransaction} />
    </AuthProvider>,
  );
  return { createTransaction, user: userEvent.setup() };
}

describe('<Dashboard /> (integração dos componentes)', () => {
  beforeEach(() => {
    mockElementSize();
  });
  afterEach(() => vi.restoreAllMocks());

  it('mostra o esqueleto de carregamento e depois todas as seções', async () => {
    renderDashboard(() => Promise.resolve(makeDashboardData()));

    expect(screen.getByLabelText('Carregando dashboard')).toBeInTheDocument();

    expect(await screen.findByRole('article', { name: 'Saldo Total' })).toBeInTheDocument();
    expect(screen.queryByLabelText('Carregando dashboard')).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Fluxo de Caixa Mensal' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Despesas por Categoria' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Simulador de Metas' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Histórico de Transações' })).toBeInTheDocument();
    expect(screen.getByText('Ana Souza')).toBeInTheDocument();
  });

  it('alimenta o simulador com o saldo e a economia média reais', async () => {
    renderDashboard(() => Promise.resolve(makeDashboardData()));
    // saldo 6.879,50; média dos meses: (1.379,50 + 5.500,00) / 2 = 3.439,75
    expect(await screen.findByLabelText('Valor já guardado')).toHaveValue('6879,50');
    expect(screen.getByLabelText('Aporte mensal')).toHaveValue('3439,75');
  });

  it('mostra erro com opção de tentar novamente', async () => {
    const loadData = vi.fn<() => Promise<DashboardData>>()
      .mockRejectedValueOnce(new Error('offline'))
      .mockResolvedValueOnce(makeDashboardData());
    const { user } = renderDashboard(loadData);

    expect(await screen.findByRole('alert')).toHaveTextContent('Não foi possível carregar os dados do dashboard.');
    await user.click(screen.getByRole('button', { name: /Tentar novamente/ }));

    expect(await screen.findByRole('article', { name: 'Saldo Total' })).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(loadData).toHaveBeenCalledTimes(2);
  });

  it('cria uma transação pelo modal e recarrega os dados', async () => {
    const initial = makeDashboardData({ transactions: [] });
    const updated = makeDashboardData({
      transactions: [makeTransaction({ id: 'novo', title: 'Bônus', type: 'INCOME', amount: 50000 })],
    });
    const loadData = vi.fn<() => Promise<DashboardData>>()
      .mockResolvedValueOnce(initial)
      .mockResolvedValueOnce(updated);
    const createTransaction = vi.fn<(input: NewTransactionInput) => Promise<unknown>>().mockResolvedValue({});
    const { user } = renderDashboard(loadData, createTransaction);

    expect(await screen.findByText('Nenhuma transação encontrada')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Nova Transação' }));
    const dialog = screen.getByRole('dialog', { name: 'Nova Transação' });
    await user.click(within(dialog).getByRole('button', { name: '+ Receita (Entrada)' }));
    await user.type(within(dialog).getByLabelText('Descrição'), 'Bônus');
    await user.type(within(dialog).getByLabelText('Valor (R$)'), '500');
    await user.click(within(dialog).getByRole('button', { name: 'Salvar Transação' }));

    expect(createTransaction).toHaveBeenCalledWith({ description: 'Bônus', amount: 50000, type: 'INCOME', category: 'Geral' });
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(await screen.findByRole('row', { name: /Bônus/ })).toBeInTheDocument();
    expect(loadData).toHaveBeenCalledTimes(2);
  });
});
