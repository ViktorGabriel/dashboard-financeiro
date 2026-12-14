export const TRANSACTION_TYPES = ['INCOME', 'EXPENSE'] as const;

export type TransactionType = (typeof TRANSACTION_TYPES)[number];

export const DEFAULT_CATEGORY = 'Geral';

export function isTransactionType(value: unknown): value is TransactionType {
    return typeof value === 'string' && (TRANSACTION_TYPES as readonly string[]).includes(value);
}

export interface Transaction {
    id: string;
    title: string;
    amount: number; // sempre em centavos para evitar erros de ponto flutuante
    type: TransactionType;
    createdAt: Date;
    category: string;
    userId: string;
}

export interface CreateTransactionDTO {
    description: string;
    amount: number;
    type: TransactionType;
    category: string;
    userId: string;
}

export interface FilterTransactionsDTO {
    type?: TransactionType;
    category?: string;
    startDate?: Date;
    endDate?: Date;
    userId?: string;
}

export interface FinancialSummary {
    incomes: number;
    expenses: number;
    balance: number;
}
