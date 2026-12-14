import { afterEach, describe, expect, it, vi } from 'vitest';
import { loadConfig } from '../../config/env';

describe('loadConfig', () => {
    afterEach(() => vi.restoreAllMocks());

    it('lê as variáveis de ambiente', () => {
        const config = loadConfig({
            PORT: '4000', DATABASE_URL: 'file:./x.db', JWT_SECRET: 's3cr3t', CORS_ORIGIN: 'http://a.com, http://b.com',
        });
        expect(config).toEqual({
            port: 4000, databaseUrl: 'file:./x.db', jwtSecret: 's3cr3t', corsOrigin: ['http://a.com', 'http://b.com'],
        });
    });

    it('usa padrões de desenvolvimento e avisa quando JWT_SECRET falta', () => {
        const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
        const config = loadConfig({});
        expect(config.port).toBe(3000);
        expect(config.corsOrigin).toBe('*');
        expect(config.jwtSecret).toBeTruthy();
        expect(warn).toHaveBeenCalledOnce();
    });

    it('falha em produção sem JWT_SECRET', () => {
        expect(() => loadConfig({ NODE_ENV: 'production' })).toThrow('JWT_SECRET é obrigatório em produção.');
    });

    it('falha com PORT inválida', () => {
        expect(() => loadConfig({ JWT_SECRET: 'x', PORT: 'abc' })).toThrow('PORT inválida');
    });
});
