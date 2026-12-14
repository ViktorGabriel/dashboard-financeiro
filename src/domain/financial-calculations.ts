import { CashFlowPoint, CategoryBreakdown } from './analytics';
import { FinancialSummary, Transaction } from './transaction';

type Amounts = Pick<Transaction, 'amount' | 'type'>;

/** Soma receitas e despesas (em centavos) e calcula o saldo líquido. */
export function calculateSummary(transactions: readonly Amounts[]): FinancialSummary {
    let incomes = 0;
    let expenses = 0;

    for (const t of transactions) {
        if (t.type === 'INCOME') incomes += t.amount;
        else expenses += t.amount;
    }

    return { incomes, expenses, balance: incomes - expenses };
}

/** Período mensal no formato "AAAA-MM" (UTC). */
export function toMonthlyPeriod(date: Date): string {
    return date.toISOString().slice(0, 7);
}

/** Agrega receitas, despesas e saldo por mês, em ordem cronológica. */
export function calculateCashFlow(
    transactions: readonly Pick<Transaction, 'amount' | 'type' | 'createdAt'>[],
): CashFlowPoint[] {
    const byPeriod = new Map<string, Amounts[]>();

    for (const t of transactions) {
        const period = toMonthlyPeriod(new Date(t.createdAt));
        const bucket = byPeriod.get(period);
        if (bucket) bucket.push(t);
        else byPeriod.set(period, [t]);
    }

    return Array.from(byPeriod.entries())
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([period, items]) => ({ period, ...calculateSummary(items) }));
}

/**
 * Distribuição das DESPESAS por categoria, ordenada do maior para o menor total.
 * Percentual com uma casa decimal (ex.: 42.5 = 42,5%).
 */
export function calculateCategoryBreakdown(
    transactions: readonly Pick<Transaction, 'amount' | 'type' | 'category'>[],
): CategoryBreakdown[] {
    const expenses = transactions.filter((t) => t.type === 'EXPENSE');
    const grandTotal = expenses.reduce((sum, t) => sum + t.amount, 0);

    if (grandTotal === 0) return [];

    const totals = new Map<string, number>();
    for (const t of expenses) {
        totals.set(t.category, (totals.get(t.category) ?? 0) + t.amount);
    }

    return Array.from(totals.entries())
        .map(([category, total]) => ({
            category,
            total,
            percentage: Math.round((total / grandTotal) * 1000) / 10,
        }))
        .sort((a, b) => b.total - a.total || a.category.localeCompare(b.category));
}
