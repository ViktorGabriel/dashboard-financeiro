import { describe, it, expect, beforeEach } from 'vitest';
import { inMemoryTransactionRepository } from '../repositories/in-memory-transaction-repository';
import { CreateTransactionUseCase } from '../use-cases/create-transaction';
import { GetCashFlowUseCase } from '../use-cases/get-cash-flow';
import { GetCategoryBreakdownUseCase } from '../use-cases/get-category-breakdown';

describe('Financial Analytics Use Cases', () => {
    let repository: inMemoryTransactionRepository;
    let createTransactionUseCase: CreateTransactionUseCase;
    let getCashFlowUseCase: GetCashFlowUseCase;
    let getCategoryBreakdownUseCase: GetCategoryBreakdownUseCase;

    beforeEach(() => {
        repository = new inMemoryTransactionRepository();
        createTransactionUseCase = new CreateTransactionUseCase(repository);
        getCashFlowUseCase = new GetCashFlowUseCase(repository);
        getCategoryBreakdownUseCase = new GetCategoryBreakdownUseCase(repository);
    });

    describe('GetCashFlowUseCase', () => {
        it('deve agregar receitas, despesas e saldo líquido por período mensal', async () => {
            await createTransactionUseCase.execute({
                description: 'Salário Mensal',
                amount: 800000, // R$ 8.000,00
                type: 'INCOME',
                category: 'Salário',
                userId: 'user-1'
            });

            await createTransactionUseCase.execute({
                description: 'Aluguel',
                amount: 250000, // R$ 2.500,00
                type: 'EXPENSE',
                category: 'Moradia',
                userId: 'user-1'
            });

            const cashFlow = await getCashFlowUseCase.execute();

            expect(cashFlow.length).toBe(1);
            expect(cashFlow[0].incomes).toBe(800000);
            expect(cashFlow[0].expenses).toBe(250000);
            expect(cashFlow[0].balance).toBe(550000);
        });

        it('deve retornar array vazio quando não houver transações', async () => {
            const cashFlow = await getCashFlowUseCase.execute();
            expect(cashFlow).toEqual([]);
        });
    });

    describe('GetCategoryBreakdownUseCase', () => {
        it('deve calcular porcentagens e totais de despesas agrupados por categoria', async () => {
            // R$ 300 Alimentação
            await createTransactionUseCase.execute({
                description: 'Restaurante',
                amount: 30000,
                type: 'EXPENSE',
                category: 'Alimentação',
                userId: 'user-1'
            });

            // R$ 700 Moradia
            await createTransactionUseCase.execute({
                description: 'Condomínio',
                amount: 70000,
                type: 'EXPENSE',
                category: 'Moradia',
                userId: 'user-1'
            });

            // Receita não deve entrar no cálculo de despesas por categoria
            await createTransactionUseCase.execute({
                description: 'Freelance',
                amount: 500000,
                type: 'INCOME',
                category: 'Extra',
                userId: 'user-1'
            });

            const breakdown = await getCategoryBreakdownUseCase.execute();

            expect(breakdown.length).toBe(2);
            // Ordenado pelo maior total
            expect(breakdown[0].category).toBe('Moradia');
            expect(breakdown[0].total).toBe(70000);
            expect(breakdown[0].percentage).toBe(70);

            expect(breakdown[1].category).toBe('Alimentação');
            expect(breakdown[1].total).toBe(30000);
            expect(breakdown[1].percentage).toBe(30);
        });

        it('deve retornar array vazio se não houver despesas cadastradas', async () => {
            await createTransactionUseCase.execute({
                description: 'Investimentos',
                amount: 100000,
                type: 'INCOME',
                category: 'Rendimentos',
                userId: 'user-1'
            });

            const breakdown = await getCategoryBreakdownUseCase.execute();
            expect(breakdown).toEqual([]);
        });
    });
});
