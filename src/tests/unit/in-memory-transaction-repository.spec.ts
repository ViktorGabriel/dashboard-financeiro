import { beforeEach, describe, expect, it } from 'vitest';
import { InMemoryTransactionRepository } from '../../repositories/in-memory-transaction-repository';
import { createFakeClock, makeCreateDTO } from '../helpers/fixtures';

describe('InMemoryTransactionRepository (filtros)', () => {
    let repository: InMemoryTransactionRepository;

    beforeEach(async () => {
        const clock = createFakeClock('2026-07-10T12:00:00Z');
        repository = new InMemoryTransactionRepository(clock.now);

        await repository.create(makeCreateDTO({ description: 'Salário', type: 'INCOME', category: 'Salário', amount: 500000 }));
        clock.set('2026-08-01T00:00:00Z');
        await repository.create(makeCreateDTO({ description: 'Aluguel', category: 'Moradia', amount: 200000 }));
        clock.set('2026-08-31T23:59:59Z');
        await repository.create(makeCreateDTO({ description: 'Mercado', category: 'Alimentação', amount: 45000 }));
        clock.set('2026-09-02T09:00:00Z');
        await repository.create(makeCreateDTO({ description: 'Outro usuário', userId: 'user-2', amount: 100 }));
    });

    it('ordena da transação mais recente para a mais antiga', async () => {
        const titles = (await repository.findAll()).map((t) => t.title);
        expect(titles).toEqual(['Outro usuário', 'Mercado', 'Aluguel', 'Salário']);
    });

    it('filtra por usuário', async () => {
        const result = await repository.findAll({ userId: 'user-2' });
        expect(result.map((t) => t.title)).toEqual(['Outro usuário']);
    });

    it('filtra por tipo', async () => {
        const result = await repository.findAll({ userId: 'user-1', type: 'INCOME' });
        expect(result.map((t) => t.title)).toEqual(['Salário']);
    });

    it('filtra por categoria exata (mesma semântica do Prisma/SQLite)', async () => {
        expect(await repository.findAll({ category: 'Moradia' })).toHaveLength(1);
        expect(await repository.findAll({ category: 'moradia' })).toHaveLength(0);
    });

    it('filtra por intervalo de datas inclusivo nas duas pontas', async () => {
        const result = await repository.findAll({
            userId: 'user-1',
            startDate: new Date('2026-08-01T00:00:00Z'),
            endDate: new Date('2026-08-31T23:59:59.999Z'),
        });
        expect(result.map((t) => t.title)).toEqual(['Mercado', 'Aluguel']);
    });

    it('combina múltiplos filtros', async () => {
        const result = await repository.findAll({
            userId: 'user-1',
            type: 'EXPENSE',
            category: 'Alimentação',
            startDate: new Date('2026-08-01T00:00:00Z'),
        });
        expect(result.map((t) => t.title)).toEqual(['Mercado']);
    });

    it('retorna cópias — mutar o resultado não altera o repositório', async () => {
        const [first] = await repository.findAll();
        first.amount = 0;
        const [again] = await repository.findAll();
        expect(again.amount).toBe(100);
    });
});
