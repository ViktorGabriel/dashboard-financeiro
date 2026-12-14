export type TransactionType = 'INCOME' | 'EXPENSE';

/** Transação como retornada pela API (datas serializadas em ISO 8601). */
export interface Transaction {
  id: string;
  title: string;
  /** Valor em centavos, sempre positivo; o sinal é dado por `type`. */
  amount: number;
  type: TransactionType;
  category: string;
  createdAt: string;
}

export interface Summary {
  incomes: number;
  expenses: number;
  balance: number;
}

export interface CashFlowPoint extends Summary {
  /** Mês no formato AAAA-MM. */
  period: string;
}

export interface CategoryBreakdown {
  category: string;
  total: number;
  percentage: number;
}

export interface NewTransactionInput {
  description: string;
  amount: number;
  type: TransactionType;
  category: string;
}

export interface DashboardData {
  summary: Summary;
  cashFlow: CashFlowPoint[];
  categories: CategoryBreakdown[];
  transactions: Transaction[];
}
