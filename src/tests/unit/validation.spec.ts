import { describe, expect, it } from 'vitest';
import { ValidationError } from '../../domain/errors';
import {
    LIMITS,
    parseCreateTransactionInput,
    parseDateParam,
    parseLoginInput,
    parseRegisterInput,
    parseTransactionFilters,
} from '../../domain/validation';

const validBody = { description: 'Mercado', amount: 1500, type: 'EXPENSE', category: 'Alimentação' };

describe('parseTransactionFilters', () => {
    it('retorna filtros vazios quando nada é informado', () => {
        expect(parseTransactionFilters({})).toEqual({
            type: undefined, category: undefined, startDate: undefined, endDate: undefined,
        });
    });

    it('ignora parâmetros vazios ou só com espaços', () => {
        expect(parseTransactionFilters({ type: '', category: '   ' })).toMatchObject({
            type: undefined, category: undefined,
        });
    });

    it('aceita tipos válidos e normaliza a categoria', () => {
        expect(parseTransactionFilters({ type: 'INCOME', category: ' Salário ' })).toMatchObject({
            type: 'INCOME', category: 'Salário',
        });
    });

    it('rejeita tipo desconhecido', () => {
        expect(() => parseTransactionFilters({ type: 'TRANSFER' })).toThrow(ValidationError);
    });

    it('rejeita parâmetro repetido (array) na query', () => {
        expect(() => parseTransactionFilters({ category: ['a', 'b'] })).toThrow('Parâmetro "category" inválido.');
    });

    it('trata endDate sem horário como fim do dia (inclusivo)', () => {
        const { startDate, endDate } = parseTransactionFilters({ startDate: '2026-08-01', endDate: '2026-08-31' });
        expect(startDate?.toISOString()).toBe('2026-08-01T00:00:00.000Z');
        expect(endDate?.toISOString()).toBe('2026-08-31T23:59:59.999Z');
    });

    it('respeita datas com horário explícito', () => {
        expect(parseDateParam('2026-08-31T10:00:00Z', 'end').toISOString()).toBe('2026-08-31T10:00:00.000Z');
    });

    it('rejeita datas inválidas', () => {
        expect(() => parseTransactionFilters({ startDate: 'ontem' })).toThrow('Data inválida: "ontem".');
    });

    it('rejeita intervalo invertido', () => {
        expect(() => parseTransactionFilters({ startDate: '2026-09-01', endDate: '2026-08-01' }))
            .toThrow('A data inicial deve ser anterior à data final.');
    });
});

describe('parseCreateTransactionInput', () => {
    it('aceita e normaliza um corpo válido', () => {
        expect(parseCreateTransactionInput({ ...validBody, description: '  Mercado  ' })).toEqual(validBody);
    });

    it('usa "Geral" quando a categoria não é informada', () => {
        expect(parseCreateTransactionInput({ ...validBody, category: undefined }).category).toBe('Geral');
        expect(parseCreateTransactionInput({ ...validBody, category: '   ' }).category).toBe('Geral');
    });

    it('ignora campos extras como userId (o usuário vem do token)', () => {
        const parsed = parseCreateTransactionInput({ ...validBody, userId: 'intruso' });
        expect(parsed).not.toHaveProperty('userId');
    });

    it.each([
        [null, 'Corpo da requisição inválido.'],
        ['texto', 'Corpo da requisição inválido.'],
        [[validBody], 'Corpo da requisição inválido.'],
        [{ ...validBody, description: ' ' }, 'Descrição não pode ser vazia!'],
        [{ ...validBody, description: undefined }, 'Descrição não pode ser vazia!'],
        [{ ...validBody, description: 'x'.repeat(LIMITS.descriptionMaxLength + 1) }, 'no máximo'],
        [{ ...validBody, amount: '1500' }, 'Valor deve ser numérico.'],
        [{ ...validBody, amount: Number.NaN }, 'Valor deve ser numérico.'],
        [{ ...validBody, amount: Number.POSITIVE_INFINITY }, 'Valor deve ser numérico.'],
        [{ ...validBody, amount: 0 }, 'Valor deve ser maior que 0!'],
        [{ ...validBody, amount: -100 }, 'Valor deve ser maior que 0!'],
        [{ ...validBody, amount: 10.5 }, 'O valor deve ser um número inteiro em centavos.'],
        [{ ...validBody, amount: LIMITS.maxAmountInCents + 1 }, 'Valor excede o limite permitido.'],
        [{ ...validBody, type: 'income' }, 'Tipo deve ser INCOME ou EXPENSE.'],
        [{ ...validBody, type: undefined }, 'Tipo deve ser INCOME ou EXPENSE.'],
        [{ ...validBody, category: 'c'.repeat(LIMITS.categoryMaxLength + 1) }, 'Categoria deve ter no máximo'],
    ])('rejeita corpo inválido %#', (body, message) => {
        expect(() => parseCreateTransactionInput(body)).toThrow(message);
    });
});

describe('parseRegisterInput', () => {
    const valid = { name: 'Ana', email: 'ana@email.com', password: 'segredo1' };

    it('normaliza e-mail para minúsculas e remove espaços', () => {
        expect(parseRegisterInput({ ...valid, name: ' Ana ', email: ' ANA@Email.com ' })).toEqual(valid);
    });

    it.each([
        [{ ...valid, name: '' }, 'Nome é obrigatório(a).'],
        [{ ...valid, name: 'n'.repeat(LIMITS.nameMaxLength + 1) }, 'Nome deve ter no máximo'],
        [{ ...valid, email: 'sem-arroba' }, 'E-mail inválido.'],
        [{ ...valid, email: undefined }, 'E-mail é obrigatório(a).'],
        [{ ...valid, password: '123' }, 'A senha deve ter pelo menos 6 caracteres.'],
        [{ ...valid, password: 123456 }, 'A senha deve ter pelo menos 6 caracteres.'],
    ])('rejeita cadastro inválido %#', (body, message) => {
        expect(() => parseRegisterInput(body)).toThrow(message);
    });
});

describe('parseLoginInput', () => {
    it('normaliza o e-mail', () => {
        expect(parseLoginInput({ email: 'ANA@email.com', password: 'x' })).toEqual({ email: 'ana@email.com', password: 'x' });
    });

    it('exige senha', () => {
        expect(() => parseLoginInput({ email: 'ana@email.com' })).toThrow('Senha é obrigatório(a).');
    });
});
