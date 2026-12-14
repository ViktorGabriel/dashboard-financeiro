import { PrismaBetterSqlite3 } from '@prisma/adapter-better-sqlite3';
import { PrismaClient } from '../generated/prisma/client';

/** Cria um PrismaClient com o adapter SQLite. Compartilhe uma única instância por processo. */
export function createPrismaClient(databaseUrl: string): PrismaClient {
    const adapter = new PrismaBetterSqlite3({ url: databaseUrl });
    return new PrismaClient({ adapter });
}

export type { PrismaClient };
