import type { Transaction, TransactionType } from '../types/finance';
import { toLocalDateKey } from './formatters';

export interface TransactionFilters {
  type: TransactionType | 'ALL';
  /** Categoria exata; vazio = todas. */
  category: string;
  /** AAAA-MM-DD inclusivo; vazio = sem limite. */
  startDate: string;
  /** AAAA-MM-DD inclusivo; vazio = sem limite. */
  endDate: string;
  /** Busca textual em descrição e categoria (ignora maiúsculas e acentos). */
  search: string;
}

export const EMPTY_FILTERS: TransactionFilters = {
  type: 'ALL',
  category: '',
  startDate: '',
  endDate: '',
  search: '',
};

export function normalizeText(text: string): string {
  return text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
}

export function hasActiveFilters(filters: TransactionFilters): boolean {
  return filters.type !== 'ALL'
    || filters.category !== ''
    || filters.startDate !== ''
    || filters.endDate !== ''
    || filters.search.trim() !== '';
}

export function filterTransactions(
  transactions: readonly Transaction[],
  filters: TransactionFilters,
): Transaction[] {
  const query = normalizeText(filters.search);

  return transactions.filter((t) => {
    if (filters.type !== 'ALL' && t.type !== filters.type) return false;
    if (filters.category && t.category !== filters.category) return false;

    if (filters.startDate || filters.endDate) {
      const day = toLocalDateKey(t.createdAt);
      if (filters.startDate && day < filters.startDate) return false;
      if (filters.endDate && day > filters.endDate) return false;
    }

    if (query) {
      const haystack = normalizeText(`${t.title} ${t.category}`);
      if (!haystack.includes(query)) return false;
    }

    return true;
  });
}

/** Categorias únicas, em ordem alfabética (pt-BR). */
export function getCategories(transactions: readonly Transaction[]): string[] {
  return [...new Set(transactions.map((t) => t.category))].sort((a, b) => a.localeCompare(b, 'pt-BR'));
}

export interface TransactionTotals {
  count: number;
  incomes: number;
  expenses: number;
  balance: number;
}

export function summarizeTransactions(transactions: readonly Transaction[]): TransactionTotals {
  let incomes = 0;
  let expenses = 0;
  for (const t of transactions) {
    if (t.type === 'INCOME') incomes += t.amount;
    else expenses += t.amount;
  }
  return { count: transactions.length, incomes, expenses, balance: incomes - expenses };
}
