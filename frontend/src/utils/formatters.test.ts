import { describe, expect, it } from 'vitest';
import {
  formatAxisTick,
  formatCurrency,
  formatDate,
  formatDuration,
  formatMonthYear,
  formatPeriod,
  toLocalDateKey,
} from './formatters';

// Intl usa espaço não separável entre "R$" e o valor.
const brl = (text: string) => text.replace(/\s/g, ' ');

describe('formatters', () => {
  it.each([
    [0, 'R$ 0,00'],
    [1, 'R$ 0,01'],
    [123456, 'R$ 1.234,56'],
    [-5000, '-R$ 50,00'],
  ])('formatCurrency(%i) → %s', (cents, expected) => {
    expect(brl(formatCurrency(cents))).toBe(expected);
  });

  it('formatDate usa o padrão dd/mm/aaaa', () => {
    expect(formatDate('2026-08-05T12:00:00.000Z')).toBe('05/08/2026');
  });

  it.each([
    ['2026-01', 'jan/26'],
    ['2026-08', 'ago/26'],
    ['2025-12', 'dez/25'],
    ['2026-13', '2026-13'],
    ['agosto', 'agosto'],
  ])('formatPeriod(%s) → %s', (period, expected) => {
    expect(formatPeriod(period)).toBe(expected);
  });

  it('formatMonthYear', () => {
    expect(formatMonthYear(new Date(2028, 2, 1))).toBe('mar/2028');
  });

  it.each([
    [0, '0 meses'],
    [1, '1 mês'],
    [11, '11 meses'],
    [12, '1 ano'],
    [14, '1 ano e 2 meses'],
    [25, '2 anos e 1 mês'],
  ])('formatDuration(%i) → %s', (months, expected) => {
    expect(formatDuration(months)).toBe(expected);
  });

  it('toLocalDateKey gera AAAA-MM-DD', () => {
    expect(toLocalDateKey('2026-08-05T12:00:00.000Z')).toBe('2026-08-05');
  });

  it.each([
    [50000, 'R$500'],
    [150000, 'R$1,5 mil'],
    [100000000, 'R$1.000 mil'],
    [0, 'R$0'],
  ])('formatAxisTick(%i) → %s', (cents, expected) => {
    expect(formatAxisTick(cents)).toBe(expected);
  });
});
