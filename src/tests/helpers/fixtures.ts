import { CreateTransactionDTO, Transaction } from '../../domain/transaction';

/** Relógio controlável para gerar `createdAt` determinístico no repositório em memória. */
export function createFakeClock(initial: string) {
    let current = new Date(initial);
    return {
        now: () => new Date(current),
        set: (iso: string) => {
            current = new Date(iso);
        },
    };
}

export function makeTransaction(overrides: Partial<Transaction> = {}): Transaction {
    return {
        id: overrides.id ?? Math.random().toString(36).slice(2),
        title: 'Transação',
        amount: 1000,
        type: 'EXPENSE',
        category: 'Geral',
        userId: 'user-1',
        createdAt: new Date('2026-08-15T12:00:00Z'),
        ...overrides,
    };
}

export function makeCreateDTO(overrides: Partial<CreateTransactionDTO> = {}): CreateTransactionDTO {
    return {
        description: 'Transação',
        amount: 1000,
        type: 'EXPENSE',
        category: 'Geral',
        userId: 'user-1',
        ...overrides,
    };
}
