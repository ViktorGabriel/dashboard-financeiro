import { vi } from 'vitest';
import { render, type RenderOptions } from '@testing-library/react';
import type { ReactElement, ReactNode } from 'react';
import { ThemeProvider } from '../contexts/ThemeContext';
import type { CashFlowPoint, CategoryBreakdown, DashboardData, Transaction } from '../types/finance';

function Providers({ children }: { children: ReactNode }) {
  return <ThemeProvider>{children}</ThemeProvider>;
}

export function renderWithTheme(ui: ReactElement, options?: Omit<RenderOptions, 'wrapper'>) {
  return render(ui, { wrapper: Providers, ...options });
}

let sequence = 0;

export function makeTransaction(overrides: Partial<Transaction> = {}): Transaction {
  sequence += 1;
  return {
    id: `tx-${sequence}`,
    title: 'Transação',
    amount: 1000,
    type: 'EXPENSE',
    category: 'Geral',
    createdAt: '2026-08-15T12:00:00.000Z',
    ...overrides,
  };
}

export const sampleTransactions: Transaction[] = [
  makeTransaction({ id: 't1', title: 'Salário', amount: 800000, type: 'INCOME', category: 'Salário', createdAt: '2026-08-05T12:00:00.000Z' }),
  makeTransaction({ id: 't2', title: 'Aluguel', amount: 250000, type: 'EXPENSE', category: 'Moradia', createdAt: '2026-08-06T12:00:00.000Z' }),
  makeTransaction({ id: 't3', title: 'Restaurante Árabe', amount: 12050, type: 'EXPENSE', category: 'Alimentação', createdAt: '2026-07-20T12:00:00.000Z' }),
  makeTransaction({ id: 't4', title: 'Freelance', amount: 150000, type: 'INCOME', category: 'Extra', createdAt: '2026-07-10T12:00:00.000Z' }),
];

export const sampleCashFlow: CashFlowPoint[] = [
  { period: '2026-07', incomes: 150000, expenses: 12050, balance: 137950 },
  { period: '2026-08', incomes: 800000, expenses: 250000, balance: 550000 },
];

export const sampleCategories: CategoryBreakdown[] = [
  { category: 'Moradia', total: 250000, percentage: 95.4 },
  { category: 'Alimentação', total: 12050, percentage: 4.6 },
];

export function makeDashboardData(overrides: Partial<DashboardData> = {}): DashboardData {
  return {
    summary: { incomes: 950000, expenses: 262050, balance: 687950 },
    cashFlow: sampleCashFlow,
    categories: sampleCategories,
    transactions: sampleTransactions,
    ...overrides,
  };
}

/**
 * jsdom não faz layout: getBoundingClientRect retorna 0 e o ResponsiveContainer do
 * Recharts não desenha. Simula um container com dimensões reais.
 */
export function mockElementSize(width = 600, height = 300) {
  return vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue({
    width, height, top: 0, left: 0, right: width, bottom: height, x: 0, y: 0, toJSON: () => ({}),
  } as DOMRect);
}
