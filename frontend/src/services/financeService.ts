import type {
  CashFlowPoint,
  CategoryBreakdown,
  DashboardData,
  NewTransactionInput,
  Summary,
  Transaction,
} from '../types/finance';
import { api } from './api';

export async function fetchSummary(): Promise<Summary> {
  return (await api.get<Summary>('/summary')).data;
}

export async function fetchCashFlow(): Promise<CashFlowPoint[]> {
  return (await api.get<CashFlowPoint[]>('/dashboard/cash-flow')).data;
}

export async function fetchCategoryBreakdown(): Promise<CategoryBreakdown[]> {
  return (await api.get<CategoryBreakdown[]>('/dashboard/categories')).data;
}

export async function fetchTransactions(): Promise<Transaction[]> {
  return (await api.get<Transaction[]>('/transactions')).data;
}

export async function createTransaction(input: NewTransactionInput): Promise<Transaction> {
  return (await api.post<Transaction>('/transactions', input)).data;
}

/** Carrega, em paralelo, tudo o que o dashboard precisa. */
export async function fetchDashboardData(): Promise<DashboardData> {
  const [summary, cashFlow, categories, transactions] = await Promise.all([
    fetchSummary(),
    fetchCashFlow(),
    fetchCategoryBreakdown(),
    fetchTransactions(),
  ]);
  return { summary, cashFlow, categories, transactions };
}
