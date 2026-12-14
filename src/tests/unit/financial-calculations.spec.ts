import { describe, expect, it } from 'vitest';
import {
    calculateCashFlow,
    calculateCategoryBreakdown,
    calculateSummary,
    toMonthlyPeriod,
} from '../../domain/financial-calculations';
import { makeTransaction } from '../helpers/fixtures';

describe('calculateSummary', () => {
    it('retorna zeros para lista vazia', () => {
        expect(calculateSummary([])).toEqual({ incomes: 0, expenses: 0, balance: 0 });
    });

    it('soma receitas e despesas em centavos e calcula o saldo', () => {
        const summary = calculateSummary([
            makeTransaction({ type: 'INCOME', amount: 800000 }),
            makeTransaction({ type: 'INCOME', amount: 150050 }),
            makeTransaction({ type: 'EXPENSE', amount: 250000 }),
            makeTransaction({ type: 'EXPENSE', amount: 99 }),
        ]);

        expect(summary).toEqual({ incomes: 950050, expenses: 250099, balance: 699951 });
    });

    it('permite saldo negativo', () => {
        const summary = calculateSummary([
            makeTransaction({ type: 'INCOME', amount: 1000 }),
            makeTransaction({ type: 'EXPENSE', amount: 2500 }),
        ]);
        expect(summary.balance).toBe(-1500);
    });

    it('não sofre erro de ponto flutuante (trabalha com inteiros em centavos)', () => {
        const items = Array.from({ length: 10 }, () => makeTransaction({ type: 'INCOME', amount: 10 }));
        // 10 x R$ 0,10 = exatamente R$ 1,00
        expect(calculateSummary(items).incomes).toBe(100);
    });
});

describe('toMonthlyPeriod', () => {
    it('usa o mês em UTC no formato AAAA-MM', () => {
        expect(toMonthlyPeriod(new Date('2026-01-31T23:59:59.999Z'))).toBe('2026-01');
        expect(toMonthlyPeriod(new Date('2026-02-01T00:00:00.000Z'))).toBe('2026-02');
    });
});

describe('calculateCashFlow', () => {
    it('retorna array vazio sem transações', () => {
        expect(calculateCashFlow([])).toEqual([]);
    });

    it('agrupa por mês em ordem cronológica, com receitas, despesas e saldo', () => {
        const flow = calculateCashFlow([
            makeTransaction({ type: 'EXPENSE', amount: 30000, createdAt: new Date('2026-09-10T10:00:00Z') }),
            makeTransaction({ type: 'INCOME', amount: 800000, createdAt: new Date('2026-08-05T10:00:00Z') }),
            makeTransaction({ type: 'EXPENSE', amount: 250000, createdAt: new Date('2026-08-20T10:00:00Z') }),
            makeTransaction({ type: 'INCOME', amount: 100000, createdAt: new Date('2025-12-31T10:00:00Z') }),
        ]);

        expect(flow).toEqual([
            { period: '2025-12', incomes: 100000, expenses: 0, balance: 100000 },
            { period: '2026-08', incomes: 800000, expenses: 250000, balance: 550000 },
            { period: '2026-09', incomes: 0, expenses: 30000, balance: -30000 },
        ]);
    });

    it('aceita createdAt serializado como string (dados vindos de JSON)', () => {
        const flow = calculateCashFlow([
            { type: 'INCOME', amount: 500, createdAt: '2026-03-01T00:00:00.000Z' as unknown as Date },
        ]);
        expect(flow[0].period).toBe('2026-03');
    });
});

describe('calculateCategoryBreakdown', () => {
    it('retorna array vazio quando não há despesas', () => {
        expect(calculateCategoryBreakdown([makeTransaction({ type: 'INCOME', amount: 1000 })])).toEqual([]);
    });

    it('agrupa somente despesas, ordenando pelo maior total', () => {
        const breakdown = calculateCategoryBreakdown([
            makeTransaction({ category: 'Alimentação', amount: 30000 }),
            makeTransaction({ category: 'Moradia', amount: 50000 }),
            makeTransaction({ category: 'Moradia', amount: 20000 }),
            makeTransaction({ category: 'Extra', amount: 999999, type: 'INCOME' }),
        ]);

        expect(breakdown).toEqual([
            { category: 'Moradia', total: 70000, percentage: 70 },
            { category: 'Alimentação', total: 30000, percentage: 30 },
        ]);
    });

    it('arredonda o percentual para uma casa decimal', () => {
        const breakdown = calculateCategoryBreakdown([
            makeTransaction({ category: 'A', amount: 1 }),
            makeTransaction({ category: 'B', amount: 1 }),
            makeTransaction({ category: 'C', amount: 1 }),
        ]);
        expect(breakdown.map((b) => b.percentage)).toEqual([33.3, 33.3, 33.3]);
    });

    it('desempata categorias com o mesmo total por ordem alfabética (resultado estável)', () => {
        const breakdown = calculateCategoryBreakdown([
            makeTransaction({ category: 'Transporte', amount: 500 }),
            makeTransaction({ category: 'Lazer', amount: 500 }),
        ]);
        expect(breakdown.map((b) => b.category)).toEqual(['Lazer', 'Transporte']);
    });
});
