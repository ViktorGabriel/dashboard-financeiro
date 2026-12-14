import { loadConfig } from './config/env';
import { createApp } from './http/app';
import { createPrismaClient } from './lib/prisma';
import { PrismaTransactionRepository } from './repositories/prisma-transaction-repository';
import { PrismaUserRepository } from './repositories/prisma-user-repository';

const config = loadConfig();
const prisma = createPrismaClient(config.databaseUrl);

const app = createApp({
    transactionRepository: new PrismaTransactionRepository(prisma),
    userRepository: new PrismaUserRepository(prisma),
    jwtSecret: config.jwtSecret,
    corsOrigin: config.corsOrigin,
});

const server = app.listen(config.port, () => {
    console.log(`Server running on port ${config.port}`);
});

async function shutdown(signal: string) {
    console.log(`${signal} recebido, encerrando...`);
    server.close();
    await prisma.$disconnect();
    process.exit(0);
}

process.on('SIGINT', () => void shutdown('SIGINT'));
process.on('SIGTERM', () => void shutdown('SIGTERM'));
