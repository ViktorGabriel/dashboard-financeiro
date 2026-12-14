import { describe, expect, it } from 'vitest';
import { sampleTransactions } from '../test/utils';
import {
  EMPTY_FILTERS,
  filterTransactions,
  getCategories,
  hasActiveFilters,
  normalizeText,
  summarizeTransactions,
  type TransactionFilters,
} from './transactionFilters';

const titles = (filters: Partial<TransactionFilters>) =>
  filterTransactions(sampleTransactions, { ...EMPTY_FILTERS, ...filters }).map((t) => t.title);

describe('filterTransactions', () => {
  it('sem filtros retorna todas as transações, na mesma ordem', () => {
    expect(titles({})).toEqual(['Salário', 'Aluguel', 'Restaurante Árabe', 'Freelance']);
  });

  it('filtra por tipo', () => {
    expect(titles({ type: 'INCOME' })).toEqual(['Salário', 'Freelance']);
    expect(titles({ type: 'EXPENSE' })).toEqual(['Aluguel', 'Restaurante Árabe']);
  });

  it('filtra por categoria exata', () => {
    expect(titles({ category: 'Moradia' })).toEqual(['Aluguel']);
    expect(titles({ category: 'Inexistente' })).toEqual([]);
  });

  it('filtra por período inclusivo', () => {
    expect(titles({ startDate: '2026-08-01' })).toEqual(['Salário', 'Aluguel']);
    expect(titles({ endDate: '2026-07-31' })).toEqual(['Restaurante Árabe', 'Freelance']);
    expect(titles({ startDate: '2026-08-06', endDate: '2026-08-06' })).toEqual(['Aluguel']);
  });

  it('intervalo invertido não retorna nada', () => {
    expect(titles({ startDate: '2026-09-01', endDate: '2026-08-01' })).toEqual([]);
  });

  it('busca ignorando maiúsculas e acentos, em descrição e categoria', () => {
    expect(titles({ search: 'arabe' })).toEqual(['Restaurante Árabe']);
    expect(titles({ search: 'ALIMENTACAO' })).toEqual(['Restaurante Árabe']);
    expect(titles({ search: '  salário ' })).toEqual(['Salário']);
  });

  it('combina todos os filtros', () => {
    expect(titles({ type: 'EXPENSE', category: 'Alimentação', startDate: '2026-07-01', search: 'rest' }))
      .toEqual(['Restaurante Árabe']);
  });

  it('não modifica a lista original', () => {
    const copy = [...sampleTransactions];
    filterTransactions(sampleTransactions, { ...EMPTY_FILTERS, type: 'INCOME' });
    expect(sampleTransactions).toEqual(copy);
  });
});

describe('helpers de filtro', () => {
  it('hasActiveFilters', () => {
    expect(hasActiveFilters(EMPTY_FILTERS)).toBe(false);
    expect(hasActiveFilters({ ...EMPTY_FILTERS, search: '   ' })).toBe(false);
    expect(hasActiveFilters({ ...EMPTY_FILTERS, type: 'INCOME' })).toBe(true);
    expect(hasActiveFilters({ ...EMPTY_FILTERS, endDate: '2026-01-01' })).toBe(true);
  });

  it('getCategories retorna categorias únicas em ordem alfabética pt-BR', () => {
    expect(getCategories([...sampleTransactions, ...sampleTransactions])).toEqual(['Alimentação', 'Extra', 'Moradia', 'Salário']);
  });

  it('normalizeText remove acentos e normaliza caixa', () => {
    expect(normalizeText('  ÁrAbE Ção ')).toBe('arabe cao');
  });

  it('summarizeTransactions soma em centavos', () => {
    expect(summarizeTransactions(sampleTransactions)).toEqual({
      count: 4, incomes: 950000, expenses: 262050, balance: 687950,
    });
    expect(summarizeTransactions([])).toEqual({ count: 0, incomes: 0, expenses: 0, balance: 0 });
  });
});
