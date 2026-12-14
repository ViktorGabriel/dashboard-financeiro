import { ValidationError } from './errors';
import { DEFAULT_CATEGORY, FilterTransactionsDTO, TransactionType, isTransactionType } from './transaction';
import { AuthUserDTO, CreateUserDTO } from './user';

export const LIMITS = {
    descriptionMaxLength: 120,
    categoryMaxLength: 40,
    nameMaxLength: 80,
    passwordMinLength: 6,
    /** R$ 100 milhões em centavos — evita overflow e valores absurdos. */
    maxAmountInCents: 10_000_000_000,
} as const;

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DATE_ONLY_REGEX = /^\d{4}-\d{2}-\d{2}$/;

type UnknownRecord = Record<string, unknown>;

function asRecord(value: unknown): UnknownRecord {
    if (typeof value !== 'object' || value === null || Array.isArray(value)) {
        throw new ValidationError('Corpo da requisição inválido.');
    }
    return value as UnknownRecord;
}

function requiredString(record: UnknownRecord, field: string, label: string): string {
    const value = record[field];
    if (typeof value !== 'string' || value.trim() === '') {
        throw new ValidationError(`${label} é obrigatório(a).`);
    }
    return value.trim();
}

function optionalQueryString(query: UnknownRecord, field: string): string | undefined {
    const value = query[field];
    if (value === undefined || value === '') return undefined;
    if (typeof value !== 'string') {
        throw new ValidationError(`Parâmetro "${field}" inválido.`);
    }
    const trimmed = value.trim();
    return trimmed === '' ? undefined : trimmed;
}

/**
 * Converte um parâmetro de data. Datas sem horário ("AAAA-MM-DD") são tratadas
 * como o dia inteiro em UTC: início do dia para `startDate`, fim do dia para `endDate`
 * (assim `endDate=2026-08-31` inclui as transações do próprio dia 31).
 */
export function parseDateParam(value: string, boundary: 'start' | 'end'): Date {
    const date = DATE_ONLY_REGEX.test(value)
        ? new Date(`${value}T${boundary === 'start' ? '00:00:00.000' : '23:59:59.999'}Z`)
        : new Date(value);

    if (Number.isNaN(date.getTime())) {
        throw new ValidationError(`Data inválida: "${value}".`);
    }
    return date;
}

export function parseTransactionType(value: unknown): TransactionType {
    if (!isTransactionType(value)) {
        throw new ValidationError('Tipo deve ser INCOME ou EXPENSE.');
    }
    return value;
}

/** Valida e normaliza os filtros recebidos via query string. */
export function parseTransactionFilters(query: UnknownRecord): Omit<FilterTransactionsDTO, 'userId'> {
    const rawType = optionalQueryString(query, 'type');
    const category = optionalQueryString(query, 'category');
    const rawStart = optionalQueryString(query, 'startDate');
    const rawEnd = optionalQueryString(query, 'endDate');

    const startDate = rawStart ? parseDateParam(rawStart, 'start') : undefined;
    const endDate = rawEnd ? parseDateParam(rawEnd, 'end') : undefined;

    if (startDate && endDate && startDate > endDate) {
        throw new ValidationError('A data inicial deve ser anterior à data final.');
    }

    return {
        type: rawType ? parseTransactionType(rawType) : undefined,
        category,
        startDate,
        endDate,
    };
}

export interface CreateTransactionInput {
    description: string;
    amount: number;
    type: TransactionType;
    category: string;
}

/** Valida o corpo de criação de transação. O `userId` vem sempre do token, nunca do corpo. */
export function parseCreateTransactionInput(body: unknown): CreateTransactionInput {
    const record = asRecord(body);

    const description = typeof record.description === 'string' ? record.description.trim() : '';
    if (!description) {
        throw new ValidationError('Descrição não pode ser vazia!');
    }
    if (description.length > LIMITS.descriptionMaxLength) {
        throw new ValidationError(`Descrição deve ter no máximo ${LIMITS.descriptionMaxLength} caracteres.`);
    }

    const amount = record.amount;
    if (typeof amount !== 'number' || !Number.isFinite(amount)) {
        throw new ValidationError('Valor deve ser numérico.');
    }
    if (amount <= 0) {
        throw new ValidationError('Valor deve ser maior que 0!');
    }
    if (!Number.isInteger(amount)) {
        throw new ValidationError('O valor deve ser um número inteiro em centavos.');
    }
    if (amount > LIMITS.maxAmountInCents) {
        throw new ValidationError('Valor excede o limite permitido.');
    }

    const type = parseTransactionType(record.type);

    const rawCategory = typeof record.category === 'string' ? record.category.trim() : '';
    const category = rawCategory || DEFAULT_CATEGORY;
    if (category.length > LIMITS.categoryMaxLength) {
        throw new ValidationError(`Categoria deve ter no máximo ${LIMITS.categoryMaxLength} caracteres.`);
    }

    return { description, amount, type, category };
}

export function parseRegisterInput(body: unknown): CreateUserDTO {
    const record = asRecord(body);
    const name = requiredString(record, 'name', 'Nome');
    const email = requiredString(record, 'email', 'E-mail').toLowerCase();
    const password = typeof record.password === 'string' ? record.password : '';

    if (name.length > LIMITS.nameMaxLength) {
        throw new ValidationError(`Nome deve ter no máximo ${LIMITS.nameMaxLength} caracteres.`);
    }
    if (!EMAIL_REGEX.test(email)) {
        throw new ValidationError('E-mail inválido.');
    }
    if (password.length < LIMITS.passwordMinLength) {
        throw new ValidationError(`A senha deve ter pelo menos ${LIMITS.passwordMinLength} caracteres.`);
    }

    return { name, email, password };
}

export function parseLoginInput(body: unknown): AuthUserDTO {
    const record = asRecord(body);
    const email = requiredString(record, 'email', 'E-mail').toLowerCase();
    const password = typeof record.password === 'string' ? record.password : '';
    if (!password) {
        throw new ValidationError('Senha é obrigatório(a).');
    }
    return { email, password };
}
