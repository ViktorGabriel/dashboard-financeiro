import { describe, expect, it } from 'vitest';
import { centsToInputValue, parseCurrencyToCents, parsePercentage } from './currency';

describe('parseCurrencyToCents', () => {
  it.each([
    ['10', 1000],
    ['10,5', 1050],
    ['10,50', 1050],
    ['0,01', 1],
    ['1234,56', 123456],
    ['1.234,56', 123456], // regressão: antes virava 123 centavos (R$ 1,23)
    ['1.234.567,89', 123456789],
    ['1,234.56', 123456],
    ['1234.56', 123456],
    ['1.500', 150000], // ponto + 3 dígitos = milhar (pt-BR)
    ['1,500,000', 150000000],
    ['R$ 2.500,00', 250000],
    ['  99,9  ', 9990],
    ['0', 0],
  ])('"%s" → %i centavos', (input, expected) => {
    expect(parseCurrencyToCents(input)).toBe(expected);
  });

  it.each(['', '   ', 'abc', '-10', '10,999', '1,2,3.4.5', '10..5', '1e5', ',', '.'])(
    'retorna null para entrada inválida "%s"',
    (input) => {
      expect(parseCurrencyToCents(input)).toBeNull();
    },
  );

  it('não sofre erro de ponto flutuante', () => {
    // parseFloat('1.005') * 100 = 100.49999... — a conversão por string evita isso.
    expect(parseCurrencyToCents('0,29')).toBe(29);
    expect(parseCurrencyToCents('1,15')).toBe(115);
  });
});

describe('centsToInputValue', () => {
  it.each([
    [0, '0,00'],
    [5, '0,05'],
    [123456, '1234,56'],
    [-150, '-1,50'],
  ])('%i → "%s"', (cents, expected) => {
    expect(centsToInputValue(cents)).toBe(expected);
  });

  it('faz ida e volta com parseCurrencyToCents', () => {
    expect(parseCurrencyToCents(centsToInputValue(987654))).toBe(987654);
  });
});

describe('parsePercentage', () => {
  it.each([
    ['10', 10],
    ['10,5', 10.5],
    ['10.5', 10.5],
    ['12%', 12],
    ['0', 0],
  ])('"%s" → %d', (input, expected) => {
    expect(parsePercentage(input)).toBe(expected);
  });

  it.each(['', 'abc', '1,2,3'])('retorna null para "%s"', (input) => {
    expect(parsePercentage(input)).toBeNull();
  });
});

describe('parseCurrencyToCents — agrupamento de milhar inválido', () => {
  it.each(['1.23,45', '12.34.567', '1,23,456', '1.2345,00', '10.'])('rejeita "%s"', (input) => {
    expect(parseCurrencyToCents(input)).toBeNull();
  });
});
