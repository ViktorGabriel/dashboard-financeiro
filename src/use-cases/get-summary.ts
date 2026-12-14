import { FilterTransactionsDTO, FinancialSummary } from '../domain/transaction';
import { calculateSummary } from '../domain/financial-calculations';
import { ITransactionRepository } from '../repositories/i-transaction-repository';

export type UserScopedFilter = FilterTransactionsDTO & { userId: string };

export class GetSummaryUseCase {
    constructor(private readonly repository: ITransactionRepository) {}

    /** O `userId` é obrigatório: o resumo nunca pode misturar dados de usuários diferentes. */
    async execute(filter: UserScopedFilter): Promise<FinancialSummary> {
        const transactions = await this.repository.findAll(filter);
        return calculateSummary(transactions);
    }
}
