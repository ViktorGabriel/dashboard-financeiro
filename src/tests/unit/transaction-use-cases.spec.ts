import { beforeEach, describe, expect, it } from 'vitest';
import { InMemoryTransactionRepository } from '../../repositories/in-memory-transaction-repository';
import { CreateTransactionUseCase } from '../../use-cases/create-transaction';
import { GetCashFlowUseCase } from '../../use-cases/get-cash-flow';
import { GetCategoryBreakdownUseCase } from '../../use-cases/get-category-breakdown';
import { GetSummaryUseCase } from '../../use-cases/get-summary';
import { ListTransactionsUseCase } from '../../use-cases/list-transactions';
import { createFakeClock } from '../helpers/fixtures';

describe('Casos de uso de transações', () => {
    let clock: ReturnType<typeof createFakeClock>;
    let repository: InMemoryTransactionRepository;
    let createTransaction: CreateTransactionUseCase;

    const add = (userId: string, data: Record<string, unknown>, at?: string) => {
        if (at) clock.set(at);
        return createTransaction.execute({ userId, data });
    };

    beforeEach(() => {
        clock = createFakeClock('2026-08-10T12:00:00Z');
        repository = new InMemoryTransactionRepository(clock.now);
        createTransaction = new CreateTransactionUseCase(repository);
    });

    describe('CreateTransactionUseCase', () => {
        it('cria a transação associada ao usuário informado', async () => {
            const created = await add('user-1', { description: ' Salário ', amount: 10000, type: 'INCOME' });

            expect(created).toMatchObject({
                title: 'Salário', amount: 10000, type: 'INCOME', category: 'Geral', userId: 'user-1',
            });
            expect(await repository.findAll()).toHaveLength(1);
        });

        it('nunca aceita userId vindo do corpo da requisição', async () => {
            const created = await add('user-1', { description: 'X', amount: 1, type: 'INCOME', userId: 'user-2' });
            expect(created.userId).toBe('user-1');
        });

        it.each([
            [{ description: 'Inválido', amount: 0, type: 'INCOME' }, 'Valor deve ser maior que 0!'],
            [{ description: 'Inválido', amount: 10.5, type: 'INCOME' }, 'O valor deve ser um número inteiro em centavos.'],
            [{ description: ' ', amount: 1000, type: 'INCOME' }, 'Descrição não pode ser vazia!'],
            [{ description: 'Inválido', amount: 1000, type: 'OUTRO' }, 'Tipo deve ser INCOME ou EXPENSE.'],
        ])('rejeita dados inválidos e não persiste nada %#', async (data, message) => {
            await expect(add('user-1', data)).rejects.toThrow(message);
            expect(await repository.findAll()).toHaveLength(0);
        });
    });

    describe('GetSummaryUseCase', () => {
        it('calcula o resumo apenas com as transações do usuário', async () => {
            await add('user-1', { description: 'Salário', amount: 10000, type: 'INCOME' });
            await add('user-1', { description: 'Mercado', amount: 3000, type: 'EXPENSE' });
            await add('user-2', { description: 'Herança', amount: 99999999, type: 'INCOME' });

            const summary = await new GetSummaryUseCase(repository).execute({ userId: 'user-1' });

            expect(summary).toEqual({ incomes: 10000, expenses: 3000, balance: 7000 });
        });

        it('respeita filtro de período', async () => {
            await add('user-1', { description: 'Julho', amount: 5000, type: 'INCOME' }, '2026-07-15T12:00:00Z');
            await add('user-1', { description: 'Agosto', amount: 7000, type: 'INCOME' }, '2026-08-15T12:00:00Z');

            const summary = await new GetSummaryUseCase(repository).execute({
                userId: 'user-1',
                startDate: new Date('2026-08-01T00:00:00Z'),
            });
            expect(summary.incomes).toBe(7000);
        });
    });

    describe('GetCashFlowUseCase', () => {
        it('agrega por mês, em ordem cronológica, apenas para o usuário', async () => {
            await add('user-1', { description: 'Salário', amount: 800000, type: 'INCOME' }, '2026-08-05T12:00:00Z');
            await add('user-1', { description: 'Aluguel', amount: 250000, type: 'EXPENSE' }, '2026-08-06T12:00:00Z');
            await add('user-1', { description: 'Salário', amount: 800000, type: 'INCOME' }, '2026-09-05T12:00:00Z');
            await add('user-2', { description: 'Outro', amount: 1, type: 'INCOME' }, '2026-10-01T12:00:00Z');

            const flow = await new GetCashFlowUseCase(repository).execute({ userId: 'user-1' });

            expect(flow).toEqual([
                { period: '2026-08', incomes: 800000, expenses: 250000, balance: 550000 },
                { period: '2026-09', incomes: 800000, expenses: 0, balance: 800000 },
            ]);
        });

        it('retorna array vazio quando não há transações', async () => {
            expect(await new GetCashFlowUseCase(repository).execute({ userId: 'user-1' })).toEqual([]);
        });
    });

    describe('GetCategoryBreakdownUseCase', () => {
        it('calcula totais e percentuais das despesas por categoria', async () => {
            await add('user-1', { description: 'Restaurante', amount: 30000, type: 'EXPENSE', category: 'Alimentação' });
            await add('user-1', { description: 'Condomínio', amount: 70000, type: 'EXPENSE', category: 'Moradia' });
            await add('user-1', { description: 'Freelance', amount: 500000, type: 'INCOME', category: 'Extra' });

            const breakdown = await new GetCategoryBreakdownUseCase(repository).execute({ userId: 'user-1' });

            expect(breakdown).toEqual([
                { category: 'Moradia', total: 70000, percentage: 70 },
                { category: 'Alimentação', total: 30000, percentage: 30 },
            ]);
        });

        it('ignora um filtro type=INCOME e continua considerando somente despesas', async () => {
            await add('user-1', { description: 'Uber', amount: 2000, type: 'EXPENSE', category: 'Transporte' });

            const breakdown = await new GetCategoryBreakdownUseCase(repository).execute({ userId: 'user-1', type: 'INCOME' });
            expect(breakdown).toEqual([{ category: 'Transporte', total: 2000, percentage: 100 }]);
        });

        it('retorna array vazio se não houver despesas', async () => {
            await add('user-1', { description: 'Investimentos', amount: 100000, type: 'INCOME' });
            expect(await new GetCategoryBreakdownUseCase(repository).execute({ userId: 'user-1' })).toEqual([]);
        });
    });

    describe('ListTransactionsUseCase', () => {
        it('lista as transações do usuário aplicando filtros', async () => {
            await add('user-1', { description: 'A', amount: 100, type: 'INCOME' });
            await add('user-1', { description: 'B', amount: 100, type: 'EXPENSE' });
            await add('user-2', { description: 'C', amount: 100, type: 'EXPENSE' });

            const result = await new ListTransactionsUseCase(repository).execute({ userId: 'user-1', type: 'EXPENSE' });
            expect(result.map((t) => t.title)).toEqual(['B']);
        });
    });
});
