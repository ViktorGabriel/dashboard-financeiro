import { compare } from 'bcryptjs';
import { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ConflictError, UnauthorizedError } from '../../domain/errors';
import { createEnsureAuthenticated, getAuthenticatedUserId } from '../../middlewares/ensure-authenticated';
import { InMemoryUserRepository } from '../../repositories/in-memory-user-repository';
import { AuthenticateUserUseCase } from '../../use-cases/authenticate-user';
import { RegisterUserUseCase } from '../../use-cases/register-user';

const SECRET = 'test-secret';
const HASH_ROUNDS = 4;

describe('RegisterUserUseCase', () => {
    let users: InMemoryUserRepository;
    let register: RegisterUserUseCase;

    beforeEach(() => {
        users = new InMemoryUserRepository();
        register = new RegisterUserUseCase(users, HASH_ROUNDS);
    });

    it('cadastra o usuário sem expor a senha e armazena apenas o hash', async () => {
        const user = await register.execute({ name: 'Ana', email: 'Ana@Email.com', password: 'segredo1' });

        expect(user).toMatchObject({ name: 'Ana', email: 'ana@email.com' });
        expect(user).not.toHaveProperty('password');

        const stored = await users.findByEmail('ana@email.com');
        expect(stored).not.toBeNull();
        expect(stored?.password).not.toBe('segredo1');
        expect(await compare('segredo1', stored?.password ?? '')).toBe(true);
    });

    it('rejeita e-mail duplicado (sem diferenciar maiúsculas)', async () => {
        await register.execute({ name: 'Ana', email: 'ana@email.com', password: 'segredo1' });
        await expect(register.execute({ name: 'Ana 2', email: 'ANA@email.com', password: 'segredo2' }))
            .rejects.toBeInstanceOf(ConflictError);
    });

    it('valida os dados de entrada', async () => {
        await expect(register.execute({ name: 'Ana', email: 'ana@email.com', password: '1' }))
            .rejects.toThrow('A senha deve ter pelo menos 6 caracteres.');
    });
});

describe('AuthenticateUserUseCase', () => {
    let authenticate: AuthenticateUserUseCase;
    let userId: string;

    beforeEach(async () => {
        const users = new InMemoryUserRepository();
        userId = (await new RegisterUserUseCase(users, HASH_ROUNDS)
            .execute({ name: 'Ana', email: 'ana@email.com', password: 'segredo1' })).id;
        authenticate = new AuthenticateUserUseCase(users, SECRET);
    });

    it('retorna o usuário e um JWT assinado com o id no "sub"', async () => {
        const result = await authenticate.execute({ email: 'ANA@email.com', password: 'segredo1' });

        expect(result.user).toMatchObject({ id: userId, email: 'ana@email.com' });
        expect(result.user).not.toHaveProperty('password');
        const payload = jwt.verify(result.token, SECRET);
        expect(typeof payload === 'object' && payload.sub).toBe(userId);
    });

    it.each([
        [{ email: 'ana@email.com', password: 'errada' }],
        [{ email: 'naoexiste@email.com', password: 'segredo1' }],
    ])('rejeita credenciais inválidas com mensagem genérica %#', async (credentials) => {
        await expect(authenticate.execute(credentials)).rejects.toThrow(new UnauthorizedError('Credenciais inválidas.'));
    });
});

describe('ensureAuthenticated middleware', () => {
    const middleware = createEnsureAuthenticated(SECRET);

    function run(authorization?: string) {
        const req = { headers: { authorization } } as Request;
        const next = vi.fn<(error?: unknown) => void>();
        middleware(req, {} as Response, next as NextFunction);
        return { req, next };
    }

    it('anexa o userId quando o token é válido', () => {
        const { req, next } = run(`Bearer ${jwt.sign({ sub: 'user-1' }, SECRET)}`);
        expect(next).toHaveBeenCalledWith();
        expect(req.userId).toBe('user-1');
        expect(getAuthenticatedUserId(req)).toBe('user-1');
    });

    it.each([
        ['sem cabeçalho', undefined, 'Token não informado.'],
        ['esquema diferente de Bearer', 'Basic abc', 'Token não informado.'],
        ['token assinado com outro segredo', `Bearer ${jwt.sign({ sub: 'u' }, 'outro')}`, 'Token inválido ou expirado.'],
        ['token expirado', `Bearer ${jwt.sign({ sub: 'u', exp: Math.floor(Date.now() / 1000) - 10 }, SECRET)}`, 'Token inválido ou expirado.'],
        ['token sem sub', `Bearer ${jwt.sign({ foo: 'bar' }, SECRET)}`, 'Token inválido ou expirado.'],
        ['token malformado', 'Bearer abc.def', 'Token inválido ou expirado.'],
    ])('rejeita requisição %s', (_case, header, message) => {
        const { req, next } = run(header);
        const error = next.mock.calls[0][0];
        expect(error).toBeInstanceOf(UnauthorizedError);
        expect(error).toHaveProperty('message', message);
        expect(req.userId).toBeUndefined();
    });

    it('getAuthenticatedUserId falha se a rota não passou pelo middleware', () => {
        expect(() => getAuthenticatedUserId({} as Request)).toThrow(UnauthorizedError);
    });
});
