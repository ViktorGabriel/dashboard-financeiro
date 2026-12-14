const DEV_JWT_SECRET = 'dev-only-insecure-jwt-secret';

export interface AppConfig {
    port: number;
    databaseUrl: string;
    jwtSecret: string;
    corsOrigin: string | string[];
}

/**
 * Lê e valida a configuração a partir das variáveis de ambiente.
 * Em produção, a ausência de JWT_SECRET é um erro fatal (nunca usar segredo padrão).
 */
export function loadConfig(env: NodeJS.ProcessEnv = process.env): AppConfig {
    const isProduction = env.NODE_ENV === 'production';

    let jwtSecret = env.JWT_SECRET;
    if (!jwtSecret) {
        if (isProduction) {
            throw new Error('JWT_SECRET é obrigatório em produção.');
        }
        console.warn('[config] JWT_SECRET não definido — usando segredo de desenvolvimento.');
        jwtSecret = DEV_JWT_SECRET;
    }

    const port = Number(env.PORT ?? 3000);
    if (!Number.isInteger(port) || port <= 0) {
        throw new Error(`PORT inválida: ${env.PORT}`);
    }

    const corsOrigin = env.CORS_ORIGIN
        ? env.CORS_ORIGIN.split(',').map((origin) => origin.trim())
        : '*';

    return {
        port,
        databaseUrl: env.DATABASE_URL || 'file:./dev.db',
        jwtSecret,
        corsOrigin,
    };
}
