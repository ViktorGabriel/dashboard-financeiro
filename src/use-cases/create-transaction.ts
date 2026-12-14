import { Transaction } from '../domain/transaction';
import { parseCreateTransactionInput } from '../domain/validation';
import { ITransactionRepository } from '../repositories/i-transaction-repository';

export interface CreateTransactionRequest {
    userId: string;
    /** Corpo bruto recebido; é validado e normalizado aqui. */
    data: unknown;
}

export class CreateTransactionUseCase {
    constructor(private readonly repository: ITransactionRepository) {}

    async execute({ userId, data }: CreateTransactionRequest): Promise<Transaction> {
        const input = parseCreateTransactionInput(data);
        return this.repository.create({ ...input, userId });
    }
}
