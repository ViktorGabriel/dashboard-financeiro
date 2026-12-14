import request from 'supertest';
import { Express } from 'express';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import jwt from 'jsonwebtoken';
import { createApp } from '../../http/app';
import { ITransactionRepository } from '../../repositories/i-transaction-repository';
import { InMemoryTransactionRepository } from '../../repositories/in-memory-transaction-repository';
import { InMemoryUserRepository } from '../../repositories/in-memory-user-repository';
import { createFakeClock } from '../helpers/fixtures';

const SECRET = 'integration-secret';

describe('API HTTP (integração com repositórios em memória)', () => {
    let app: Express;
    let clock: ReturnType<typeof createFakeClock>;

    beforeEach(() => {
        clock = createFakeClock('2026-08-10T12:00:00Z');
        app = createApp({
            transactionRepository: new InMemoryTransactionRepository(clock.now),
            userRepository: new InMemoryUserRepository(),
            jwtSecret: SECRET,
            passwordHashRounds: 4,
        });
    });

    async function signUp(email: string): Promise<string> {
        await request(app).post('/auth/register').send({ name: 'Pessoa', email, password: 'segredo1' }).expect(201);
        const login = await request(app).post('/auth/login').send({ email, password: 'segredo1' }).expect(200);
        return login.body.token as string;
    }

    function createTx(token: string, body: Record<string, unknown>, at?: string) {
        if (at) clock.set(at);
        return request(app).post('/transactions').set('Authorization', `Bearer ${token}`).send(body);
    }

    it('GET /health responde ok', async () => {
        await request(app).get('/health').expect(200, { status: 'ok' });
    });

    describe('autenticação', () => {
        it('cadastra, faz login e não expõe a senha', async () => {
            const register = await request(app)
                .post('/auth/register')
                .send({ name: 'Ana', email: 'ana@email.com', password: 'segredo1' })
                .expect(201);
            expect(register.body).toMatchObject({ name: 'Ana', email: 'ana@email.com' });
            expect(register.body).not.toHaveProperty('password');

            const login = await request(app).post('/auth/login').send({ email: 'ana@email.com', password: 'segredo1' }).expect(200);
            expect(login.body.token).toEqual(expect.any(String));
            expect(login.body.user).not.toHaveProperty('password');
        });

        it('retorna 409 para e-mail já cadastrado', async () => {
            await signUp('ana@email.com');
            const res = await request(app).post('/auth/register').send({ name: 'Outra', email: 'ana@email.com', password: 'segredo1' });
            expect(res.status).toBe(409);
            expect(res.body.message).toBe('E-mail já cadastrado.');
        });

        it('retorna 400 para cadastro inválido', async () => {
            const res = await request(app).post('/auth/register').send({ name: 'Ana', email: 'invalido', password: 'segredo1' });
            expect(res.status).toBe(400);
            expect(res.body.message).toBe('E-mail inválido.');
        });

        it('retorna 401 para senha incorreta', async () => {
            await signUp('ana@email.com');
            const res = await request(app).post('/auth/login').send({ email: 'ana@email.com', password: 'errada' });
            expect(res.status).toBe(401);
            expect(res.body.message).toBe('Credenciais inválidas.');
        });

        it('retorna 400 para JSON malformado', async () => {
            const res = await request(app).post('/auth/login').set('Content-Type', 'application/json').send('{"email":');
            expect(res.status).toBe(400);
            expect(res.body.message).toBe('JSON malformado.');
        });
    });

    describe('rotas protegidas', () => {
        it.each(['/transactions', '/summary', '/dashboard/cash-flow', '/dashboard/categories'])(
            'GET %s exige token',
            async (path) => {
                const res = await request(app).get(path);
                expect(res.status).toBe(401);
                expect(res.body.message).toBe('Token não informado.');
            },
        );

        it('rejeita token assinado com outro segredo', async () => {
            const forged = jwt.sign({ sub: 'qualquer' }, 'segredo-falso');
            await request(app).get('/summary').set('Authorization', `Bearer ${forged}`).expect(401);
        });

        it('POST /transactions exige token', async () => {
            await request(app).post('/transactions').send({ description: 'x', amount: 1, type: 'INCOME' }).expect(401);
        });
    });

    describe('transações e dashboard', () => {
        let token: string;

        beforeEach(async () => {
            token = await signUp('ana@email.com');
            await createTx(token, { description: 'Salário', amount: 800000, type: 'INCOME', category: 'Salário' }, '2026-07-05T12:00:00Z');
            await createTx(token, { description: 'Aluguel', amount: 250000, type: 'EXPENSE', category: 'Moradia' }, '2026-07-06T12:00:00Z');
            await createTx(token, { description: 'Salário', amount: 800000, type: 'INCOME', category: 'Salário' }, '2026-08-05T12:00:00Z');
            await createTx(token, { description: 'Mercado', amount: 50000, type: 'EXPENSE', category: 'Alimentação' }, '2026-08-31T22:00:00Z');
        });

        const get = (path: string) => request(app).get(path).set('Authorization', `Bearer ${token}`);

        it('cria transação com categoria padrão e ignora userId do corpo', async () => {
            const res = await createTx(token, { description: 'Pix', amount: 1234, type: 'INCOME', userId: 'hacker' });
            expect(res.status).toBe(201);
            expect(res.body).toMatchObject({ title: 'Pix', amount: 1234, category: 'Geral' });
            expect(res.body.userId).not.toBe('hacker');
        });

        it('retorna 400 com a mensagem de validação', async () => {
            const res = await createTx(token, { description: 'Pix', amount: 12.34, type: 'INCOME' });
            expect(res.status).toBe(400);
            expect(res.body.message).toBe('O valor deve ser um número inteiro em centavos.');
        });

        it('lista transações em ordem decrescente de data', async () => {
            const res = await get('/transactions').expect(200);
            expect(res.body.map((t: { title: string }) => t.title)).toEqual(['Mercado', 'Salário', 'Aluguel', 'Salário']);
        });

        it('filtra transações por tipo, categoria e período (endDate inclui o dia inteiro)', async () => {
            const byType = await get('/transactions?type=EXPENSE').expect(200);
            expect(byType.body).toHaveLength(2);

            const byCategory = await get('/transactions?category=Moradia').expect(200);
            expect(byCategory.body.map((t: { title: string }) => t.title)).toEqual(['Aluguel']);

            const august = await get('/transactions?startDate=2026-08-01&endDate=2026-08-31').expect(200);
            expect(august.body.map((t: { title: string }) => t.title)).toEqual(['Mercado', 'Salário']);
        });

        it('retorna 400 para filtros inválidos', async () => {
            expect((await get('/transactions?type=FOO')).status).toBe(400);
            expect((await get('/transactions?startDate=abc')).status).toBe(400);
            expect((await get('/transactions?startDate=2026-09-01&endDate=2026-08-01')).status).toBe(400);
        });

        it('GET /summary calcula o resumo e aceita filtro de período', async () => {
            await get('/summary').expect(200, { incomes: 1600000, expenses: 300000, balance: 1300000 });
            await get('/summary?startDate=2026-08-01').expect(200, { incomes: 800000, expenses: 50000, balance: 750000 });
        });

        it('GET /dashboard/cash-flow agrega por mês', async () => {
            await get('/dashboard/cash-flow').expect(200, [
                { period: '2026-07', incomes: 800000, expenses: 250000, balance: 550000 },
                { period: '2026-08', incomes: 800000, expenses: 50000, balance: 750000 },
            ]);
        });

        it('GET /dashboard/categories distribui as despesas', async () => {
            await get('/dashboard/categories').expect(200, [
                { category: 'Moradia', total: 250000, percentage: 83.3 },
                { category: 'Alimentação', total: 50000, percentage: 16.7 },
            ]);
        });

        it('isola completamente os dados entre usuários (regressão: /summary somava todos)', async () => {
            const otherToken = await signUp('bruno@email.com');
            await createTx(otherToken, { description: 'Bônus', amount: 1, type: 'INCOME' });

            const asOther = (path: string) => request(app).get(path).set('Authorization', `Bearer ${otherToken}`);

            await asOther('/summary').expect(200, { incomes: 1, expenses: 0, balance: 1 });
            expect((await asOther('/transactions')).body).toHaveLength(1);
            expect((await asOther('/dashboard/categories')).body).toEqual([]);

            await get('/summary').expect(200, { incomes: 1600000, expenses: 300000, balance: 1300000 });
        });
    });

    it('responde 404 em JSON para rotas inexistentes', async () => {
        await request(app).get('/nao-existe').expect(404, { message: 'Rota não encontrada.' });
    });

    it('responde 500 genérico sem vazar detalhes de erros inesperados', async () => {
        const failing: ITransactionRepository = {
            create: () => Promise.reject(new Error('detalhe interno do banco')),
            findAll: () => Promise.reject(new Error('detalhe interno do banco')),
        };
        const failingApp = createApp({
            transactionRepository: failing,
            userRepository: new InMemoryUserRepository(),
            jwtSecret: SECRET,
        });
        const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});

        const res = await request(failingApp)
            .get('/summary')
            .set('Authorization', `Bearer ${jwt.sign({ sub: 'u1' }, SECRET)}`);

        expect(res.status).toBe(500);
        expect(res.body).toEqual({ message: 'Erro interno do servidor.' });
        expect(consoleError).toHaveBeenCalled();
        consoleError.mockRestore();
    });
});
