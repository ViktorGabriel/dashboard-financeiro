import { randomUUID } from 'node:crypto';
import { CreateTransactionDTO, FilterTransactionsDTO, Transaction } from '../domain/transaction';
import { ITransactionRepository } from './i-transaction-repository';

/**
 * Implementação em memória usada em testes. Replica a semântica do repositório Prisma
 * (filtro de categoria exato, intervalo de datas inclusivo, ordenação por data desc).
 * O relógio é injetável para permitir testes com datas determinísticas.
 */
export class InMemoryTransactionRepository implements ITransactionRepository {
    private readonly transactions: Transaction[] = [];

    constructor(private readonly clock: () => Date = () => new Date()) {}

    async create(dto: CreateTransactionDTO): Promise<Transaction> {
        const transaction: Transaction = {
            id: randomUUID(),
            title: dto.description,
            amount: dto.amount,
            type: dto.type,
            category: dto.category,
            userId: dto.userId,
            createdAt: this.clock(),
        };

        this.transactions.push(transaction);
        return { ...transaction };
    }

    async findAll(filter: FilterTransactionsDTO = {}): Promise<Transaction[]> {
        const { userId, type, category, startDate, endDate } = filter;

        return this.transactions
            .filter((t) => (userId === undefined || t.userId === userId)
                && (type === undefined || t.type === type)
                && (category === undefined || t.category === category)
                && (startDate === undefined || t.createdAt >= startDate)
                && (endDate === undefined || t.createdAt <= endDate))
            .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
            .map((t) => ({ ...t }));
    }
}
