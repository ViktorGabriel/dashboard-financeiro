import type { PrismaClient } from '../lib/prisma';
import type { Prisma, Transaction as TransactionRecord } from '../generated/prisma/client';
import { ITransactionRepository } from './i-transaction-repository';
import { Transaction, CreateTransactionDTO, FilterTransactionsDTO, isTransactionType } from '../domain/transaction';

function toDomain(record: TransactionRecord): Transaction {
    if (!isTransactionType(record.type)) {
        throw new Error(`Tipo de transação desconhecido no banco: ${record.type}`);
    }

    return {
        id: record.id,
        title: record.description,
        amount: record.amount,
        type: record.type,
        category: record.category,
        userId: record.userId,
        createdAt: record.createdAt,
    };
}

export class PrismaTransactionRepository implements ITransactionRepository {
    constructor(private readonly prisma: PrismaClient) {}

    async create(dto: CreateTransactionDTO): Promise<Transaction> {
        const record = await this.prisma.transaction.create({
            data: {
                description: dto.description,
                amount: dto.amount,
                type: dto.type,
                category: dto.category,
                userId: dto.userId,
            },
        });

        return toDomain(record);
    }

    async findAll(filter: FilterTransactionsDTO = {}): Promise<Transaction[]> {
        const where: Prisma.TransactionWhereInput = {
            userId: filter.userId,
            type: filter.type,
            category: filter.category,
        };

        if (filter.startDate || filter.endDate) {
            where.createdAt = { gte: filter.startDate, lte: filter.endDate };
        }

        const records = await this.prisma.transaction.findMany({
            where,
            orderBy: { createdAt: 'desc' },
        });

        return records.map(toDomain);
    }
}
