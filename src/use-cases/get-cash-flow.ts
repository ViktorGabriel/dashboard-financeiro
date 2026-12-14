import { CashFlowPoint } from '../domain/analytics';
import { calculateCashFlow } from '../domain/financial-calculations';
import { ITransactionRepository } from '../repositories/i-transaction-repository';
import { UserScopedFilter } from './get-summary';

export class GetCashFlowUseCase {
    constructor(private readonly repository: ITransactionRepository) {}

    async execute(filter: UserScopedFilter): Promise<CashFlowPoint[]> {
        const transactions = await this.repository.findAll(filter);
        return calculateCashFlow(transactions);
    }
}
