import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { renderWithTheme, sampleTransactions } from '../test/utils';
import * as exportModule from '../utils/exportData';
import { TransactionsPanel } from './TransactionsPanel';

const rowTitles = () =>
  screen.queryAllByRole('row').slice(1).map((row) => within(row).getAllByRole('cell')[0].textContent);

describe('<TransactionsPanel />', () => {
  afterEach(() => vi.restoreAllMocks());

  it('lista todas as transações com valores, tipos e datas', () => {
    renderWithTheme(<TransactionsPanel transactions={sampleTransactions} />);

    expect(rowTitles()).toEqual(['Salário', 'Aluguel', 'Restaurante Árabe', 'Freelance']);
    const aluguel = screen.getByRole('row', { name: /Aluguel/ });
    expect(within(aluguel).getByText('Despesa')).toBeInTheDocument();
    expect(aluguel.textContent?.replace(/\s/g, ' ')).toContain('-R$ 2.500,00');
    expect(within(aluguel).getByText('06/08/2026')).toBeInTheDocument();
    expect(screen.getByText(/4/, { selector: 'strong' })).toBeInTheDocument();
  });

  it('mostra estado vazio quando não há transações', () => {
    renderWithTheme(<TransactionsPanel transactions={[]} />);
    expect(screen.getByText('Nenhuma transação encontrada')).toBeInTheDocument();
    expect(screen.getByText(/Adicione sua primeira movimentação/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Exportar CSV/ })).toBeDisabled();
  });

  it('filtra por tipo e mostra os totais do recorte', async () => {
    const user = userEvent.setup();
    renderWithTheme(<TransactionsPanel transactions={sampleTransactions} />);

    await user.selectOptions(screen.getByRole('combobox', { name: 'Filtrar por tipo' }), 'INCOME');

    expect(rowTitles()).toEqual(['Salário', 'Freelance']);
    const totals = screen.getByText(/transações de 4/).closest('p');
    expect(totals?.textContent?.replace(/\s/g, ' ')).toContain('Receitas R$ 9.500,00');
  });

  it('mantém todas as categorias no seletor mesmo após filtrar (regressão)', async () => {
    const user = userEvent.setup();
    renderWithTheme(<TransactionsPanel transactions={sampleTransactions} />);
    const categorySelect = screen.getByRole('combobox', { name: 'Filtrar por categoria' });

    await user.selectOptions(categorySelect, 'Moradia');

    expect(rowTitles()).toEqual(['Aluguel']);
    const options = within(categorySelect).getAllByRole('option').map((o) => o.textContent);
    expect(options).toEqual(['Todas as Categorias', 'Alimentação', 'Extra', 'Moradia', 'Salário']);
  });

  it('busca textual ignora acentos', async () => {
    const user = userEvent.setup();
    renderWithTheme(<TransactionsPanel transactions={sampleTransactions} />);
    await user.type(screen.getByRole('searchbox', { name: /Buscar/ }), 'arabe');
    expect(rowTitles()).toEqual(['Restaurante Árabe']);
  });

  it('filtra por período e avisa sobre intervalo invertido', async () => {
    const user = userEvent.setup();
    renderWithTheme(<TransactionsPanel transactions={sampleTransactions} />);

    await user.type(screen.getByLabelText('Data inicial'), '2026-08-01');
    expect(rowTitles()).toEqual(['Salário', 'Aluguel']);

    await user.type(screen.getByLabelText('Data final'), '2026-07-01');
    expect(screen.getByRole('alert')).toHaveTextContent('A data inicial é posterior à data final');
    expect(screen.getByText('Nenhuma transação encontrada')).toBeInTheDocument();
    expect(screen.getByText(/Tente ajustar os filtros/)).toBeInTheDocument();
  });

  it('"Limpar filtros" restaura a lista completa', async () => {
    const user = userEvent.setup();
    renderWithTheme(<TransactionsPanel transactions={sampleTransactions} />);
    expect(screen.queryByRole('button', { name: /Limpar filtros/ })).not.toBeInTheDocument();

    await user.selectOptions(screen.getByRole('combobox', { name: 'Filtrar por tipo' }), 'EXPENSE');
    await user.click(screen.getByRole('button', { name: /Limpar filtros/ }));

    expect(rowTitles()).toHaveLength(4);
    expect(screen.getByRole('combobox', { name: 'Filtrar por tipo' })).toHaveValue('ALL');
  });

  it('exporta somente as transações visíveis, com os filtros aplicados', async () => {
    const user = userEvent.setup();
    const exportSpy = vi.spyOn(exportModule, 'exportTransactions').mockImplementation(() => {});
    renderWithTheme(<TransactionsPanel transactions={sampleTransactions} />);

    await user.selectOptions(screen.getByRole('combobox', { name: 'Filtrar por tipo' }), 'EXPENSE');
    await user.click(screen.getByRole('button', { name: /Exportar CSV/ }));
    await user.click(screen.getByRole('button', { name: /Exportar JSON/ }));

    expect(exportSpy).toHaveBeenCalledTimes(2);
    const [format, exported, filters] = exportSpy.mock.calls[0];
    expect(format).toBe('csv');
    expect(exported.map((t) => t.title)).toEqual(['Aluguel', 'Restaurante Árabe']);
    expect(filters).toMatchObject({ type: 'EXPENSE' });
    expect(exportSpy.mock.calls[1][0]).toBe('json');
  });
});
