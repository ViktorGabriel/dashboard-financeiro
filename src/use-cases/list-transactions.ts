import { Transaction } from '../domain/transaction';
import { ITransactionRepository } from '../repositories/i-transaction-repository';
import { UserScopedFilter } from './get-summary';

export class ListTransactionsUseCase {
    constructor(private readonly repository: ITransactionRepository) {}

    async execute(filter: UserScopedFilter): Promise<Transaction[]> {
        return this.repository.findAll(filter);
    }
}
