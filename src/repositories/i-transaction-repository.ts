import { Transaction, CreateTransactionDTO, FilterTransactionsDTO } from '../domain/transaction';

export interface ITransactionRepository {
    create(transaction: CreateTransactionDTO): Promise<Transaction>;
    /** Retorna as transações filtradas, da mais recente para a mais antiga. */
    findAll(filter?: FilterTransactionsDTO): Promise<Transaction[]>;
}
