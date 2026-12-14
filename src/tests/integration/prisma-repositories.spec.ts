import Database from 'better-sqlite3';
import { mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { createPrismaClient, PrismaClient } from '../../lib/prisma';
import { PrismaTransactionRepository } from '../../repositories/prisma-transaction-repository';
import { PrismaUserRepository } from '../../repositories/prisma-user-repository';

const MIGRATIONS_DIR = join(__dirname, '../../../prisma/migrations');

/** Aplica as migrações reais do projeto num banco SQLite temporário. */
function migrate(dbFile: string) {
    const db = new Database(dbFile);
    const migrations = readdirSync(MIGRATIONS_DIR, { withFileTypes: true })
        .filter((entry) => entry.isDirectory())
        .map((entry) => entry.name)
        .sort();
    for (const name of migrations) {
        db.exec(readFileSync(join(MIGRATIONS_DIR, name, 'migration.sql'), 'utf8'));
    }
    db.close();
}

describe('Repositórios Prisma (integração com SQLite real)', () => {
    let dir: string;
    let prisma: PrismaClient;
    let transactions: PrismaTransactionRepository;
    let users: PrismaUserRepository;
    let userA: string;
    let userB: string;

    beforeAll(() => {
        dir = mkdtempSync(join(tmpdir(), 'dashboard-financeiro-'));
        const dbFile = join(dir, 'test.db');
        migrate(dbFile);
        prisma = createPrismaClient(`file:${dbFile}`);
        transactions = new PrismaTransactionRepository(prisma);
        users = new PrismaUserRepository(prisma);
    });

    afterAll(async () => {
        await prisma.$disconnect();
        rmSync(dir, { recursive: true, force: true });
    });

    beforeEach(async () => {
        await prisma.transaction.deleteMany();
        await prisma.user.deleteMany({ where: { email: { not: 'system@system.com' } } });
        userA = (await users.create({ name: 'Ana', email: 'ana@email.com', password: 'x' }, 'hash-a')).id;
        userB = (await users.create({ name: 'Bruno', email: 'bruno@email.com', password: 'x' }, 'hash-b')).id;
    });

    describe('PrismaUserRepository', () => {
        it('cria e busca usuários sem expor a senha, exceto em findByEmail', async () => {
            const byId = await users.findById(userA);
            expect(byId).toEqual({ id: userA, name: 'Ana', email: 'ana@email.com', createdAt: expect.any(Date) });

            const byEmail = await users.findByEmail('ana@email.com');
            expect(byEmail?.password).toBe('hash-a');

            expect(await users.findByEmail('nao@existe.com')).toBeNull();
            expect(await users.findById('nao-existe')).toBeNull();
        });

        it('garante e-mail único', async () => {
            await expect(users.create({ name: 'Dup', email: 'ana@email.com', password: 'x' }, 'h')).rejects.toThrow(/Unique constraint/i);
        });
    });

    describe('PrismaTransactionRepository', () => {
        async function insert(userId: string, data: { description: string; amount: number; type: string; category: string; createdAt: string }) {
            await prisma.transaction.create({ data: { ...data, userId, createdAt: new Date(data.createdAt) } });
        }

        beforeEach(async () => {
            await insert(userA, { description: 'Salário', amount: 500000, type: 'INCOME', category: 'Salário', createdAt: '2026-07-10T12:00:00Z' });
            await insert(userA, { description: 'Aluguel', amount: 200000, type: 'EXPENSE', category: 'Moradia', createdAt: '2026-08-01T00:00:00Z' });
            await insert(userA, { description: 'Mercado', amount: 45000, type: 'EXPENSE', category: 'Alimentação', createdAt: '2026-08-31T23:59:59Z' });
            await insert(userB, { description: 'Do Bruno', amount: 100, type: 'EXPENSE', category: 'Moradia', createdAt: '2026-08-15T12:00:00Z' });
        });

        it('create mapeia description → title e persiste', async () => {
            const created = await transactions.create({
                description: 'Pix', amount: 1234, type: 'INCOME', category: 'Extra', userId: userA,
            });
            expect(created).toMatchObject({ title: 'Pix', amount: 1234, type: 'INCOME', category: 'Extra', userId: userA });
            expect(created.createdAt).toBeInstanceOf(Date);
        });

        it('findAll ordena por data decrescente e isola por usuário', async () => {
            const result = await transactions.findAll({ userId: userA });
            expect(result.map((t) => t.title)).toEqual(['Mercado', 'Aluguel', 'Salário']);
        });

        it('findAll filtra por tipo e categoria', async () => {
            expect((await transactions.findAll({ userId: userA, type: 'INCOME' })).map((t) => t.title)).toEqual(['Salário']);
            expect((await transactions.findAll({ category: 'Moradia' })).map((t) => t.title)).toEqual(['Do Bruno', 'Aluguel']);
        });

        it('findAll filtra por intervalo de datas inclusivo', async () => {
            const result = await transactions.findAll({
                userId: userA,
                startDate: new Date('2026-08-01T00:00:00Z'),
                endDate: new Date('2026-08-31T23:59:59.999Z'),
            });
            expect(result.map((t) => t.title)).toEqual(['Mercado', 'Aluguel']);

            const onlyEnd = await transactions.findAll({ userId: userA, endDate: new Date('2026-07-31T23:59:59.999Z') });
            expect(onlyEnd.map((t) => t.title)).toEqual(['Salário']);
        });

        it('remove as transações em cascata ao excluir o usuário', async () => {
            await prisma.user.delete({ where: { id: userB } });
            expect(await transactions.findAll({ userId: userB })).toEqual([]);
        });

        it('falha explicitamente se encontrar um tipo inválido no banco', async () => {
            await insert(userA, { description: 'Corrompida', amount: 1, type: 'TRANSFER', category: 'X', createdAt: '2026-01-01T00:00:00Z' });
            await expect(transactions.findAll({ userId: userA })).rejects.toThrow('Tipo de transação desconhecido no banco: TRANSFER');
        });
    });
});
