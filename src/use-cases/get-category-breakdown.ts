import { CategoryBreakdown } from '../domain/analytics';
import { calculateCategoryBreakdown } from '../domain/financial-calculations';
import { ITransactionRepository } from '../repositories/i-transaction-repository';
import { UserScopedFilter } from './get-summary';

export class GetCategoryBreakdownUseCase {
    constructor(private readonly repository: ITransactionRepository) {}

    /** Considera apenas despesas, independentemente do filtro de tipo recebido. */
    async execute(filter: UserScopedFilter): Promise<CategoryBreakdown[]> {
        const expenses = await this.repository.findAll({ ...filter, type: 'EXPENSE' });
        return calculateCategoryBreakdown(expenses);
    }
}
