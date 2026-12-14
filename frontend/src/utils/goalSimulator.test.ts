import { describe, expect, it } from 'vitest';
import {
  addMonths,
  averageMonthlySavings,
  MAX_SIMULATION_MONTHS,
  monthlyRateFromAnnual,
  requiredMonthlyContribution,
  simulateGoal,
  validateGoalInput,
} from './goalSimulator';

const base = { target: 1_200_000, initial: 0, monthlyContribution: 100_000, annualRatePercent: 0 };

describe('monthlyRateFromAnnual', () => {
  it('converte taxa anual efetiva em mensal equivalente', () => {
    expect(monthlyRateFromAnnual(0)).toBe(0);
    // (1,12)^(1/12) − 1 ≈ 0,9489% a.m.
    expect(monthlyRateFromAnnual(12)).toBeCloseTo(0.0094888, 6);
    // Capitalizar 12 meses deve devolver a taxa anual.
    expect((1 + monthlyRateFromAnnual(10)) ** 12 - 1).toBeCloseTo(0.1, 10);
  });
});

describe('validateGoalInput', () => {
  it.each([
    [{ ...base, target: 0 }, 'Informe uma meta maior que zero.'],
    [{ ...base, initial: -1 }, 'O valor guardado não pode ser negativo.'],
    [{ ...base, monthlyContribution: -1 }, 'O aporte mensal não pode ser negativo.'],
    [{ ...base, annualRatePercent: 101 }, 'A rentabilidade anual deve estar entre 0% e 100%.'],
    [{ ...base, annualRatePercent: Number.NaN }, 'A rentabilidade anual deve estar entre 0% e 100%.'],
  ])('rejeita entrada inválida %#', (input, message) => {
    expect(validateGoalInput(input)).toBe(message);
    expect(() => simulateGoal(input)).toThrow(message);
  });

  it('aceita entrada válida', () => {
    expect(validateGoalInput(base)).toBeNull();
  });
});

describe('simulateGoal', () => {
  it('sem juros: meta / aporte meses exatos', () => {
    const result = simulateGoal(base);
    expect(result).toMatchObject({
      status: 'reachable', months: 12, finalBalance: 1_200_000, totalContributed: 1_200_000, totalInterest: 0,
    });
    expect(result.timeline).toHaveLength(13);
    expect(result.timeline[0]).toEqual({ month: 0, balance: 0, contributed: 0 });
    expect(result.timeline[12]).toEqual({ month: 12, balance: 1_200_000, contributed: 1_200_000 });
  });

  it('arredonda para cima quando o aporte não divide a meta', () => {
    expect(simulateGoal({ ...base, monthlyContribution: 70_000 }).months).toBe(18); // 17,14 → 18
  });

  it('considera o valor inicial', () => {
    expect(simulateGoal({ ...base, initial: 600_000 }).months).toBe(6);
  });

  it('com juros compostos atinge a meta antes e gera rendimentos', () => {
    const result = simulateGoal({ ...base, target: 10_000_000, annualRatePercent: 12 });
    const withoutInterest = simulateGoal({ ...base, target: 10_000_000 });

    expect(withoutInterest.months).toBe(100);
    expect(result.months).toBeLessThan(100);
    expect(result.totalInterest).toBeGreaterThan(0);
    expect(result.finalBalance).toBe(result.totalContributed + result.totalInterest);
    expect(result.finalBalance).toBeGreaterThanOrEqual(10_000_000);
  });

  it('confere com a fórmula do valor futuro de uma série uniforme', () => {
    // FV = PMT × ((1+i)^n − 1) / i, com i mensal equivalente a 10% a.a.
    const i = monthlyRateFromAnnual(10);
    const result = simulateGoal({ target: 1e12, initial: 0, monthlyContribution: 100_000, annualRatePercent: 10 });
    const expectedAfter24 = 100_000 * (((1 + i) ** 24 - 1) / i);
    expect(result.timeline[24].balance).toBe(Math.round(expectedAfter24));
  });

  it('meta já atingida', () => {
    expect(simulateGoal({ ...base, initial: 2_000_000 })).toMatchObject({
      status: 'already-reached', months: 0, finalBalance: 2_000_000, totalInterest: 0,
    });
  });

  it('meta inalcançável sem aportes nem rendimentos', () => {
    const result = simulateGoal({ ...base, initial: 1000, monthlyContribution: 0 });
    expect(result.status).toBe('unreachable');
    expect(result.months).toBeNull();
    expect(result.timeline).toHaveLength(MAX_SIMULATION_MONTHS + 1);
  });

  it('meta inalcançável dentro do limite de 50 anos', () => {
    expect(simulateGoal({ ...base, target: 1e12, monthlyContribution: 1 }).status).toBe('unreachable');
  });
});

describe('requiredMonthlyContribution', () => {
  it('sem juros: (meta − inicial) / meses, arredondado para cima', () => {
    expect(requiredMonthlyContribution({ target: 1_200_000, initial: 0, annualRatePercent: 0, months: 12 })).toBe(100_000);
    expect(requiredMonthlyContribution({ target: 1_000_000, initial: 0, annualRatePercent: 0, months: 3 })).toBe(333_334);
    expect(requiredMonthlyContribution({ target: 1_200_000, initial: 600_000, annualRatePercent: 0, months: 6 })).toBe(100_000);
  });

  it('com juros, o aporte calculado de fato atinge a meta no prazo', () => {
    const input = { target: 5_000_000, initial: 300_000, annualRatePercent: 9.5, months: 36 };
    const pmt = requiredMonthlyContribution(input);
    const result = simulateGoal({ ...input, monthlyContribution: pmt });
    expect(result.months).toBe(36);
    // e um centavo a menos por mês já não basta em 36 meses
    expect(simulateGoal({ ...input, monthlyContribution: pmt - 1 }).months).toBe(37);
  });

  it('retorna 0 quando o valor inicial já basta (com rendimento)', () => {
    expect(requiredMonthlyContribution({ target: 1_000_000, initial: 1_000_000, annualRatePercent: 0, months: 1 })).toBe(0);
    expect(requiredMonthlyContribution({ target: 1_100_000, initial: 1_000_000, annualRatePercent: 10, months: 12 })).toBe(0);
  });

  it('rejeita prazo inválido', () => {
    expect(() => requiredMonthlyContribution({ target: 1, initial: 0, annualRatePercent: 0, months: 0 })).toThrow(RangeError);
    expect(() => requiredMonthlyContribution({ target: 1, initial: 0, annualRatePercent: 0, months: 1.5 })).toThrow(RangeError);
  });
});

describe('averageMonthlySavings', () => {
  const point = (period: string, balance: number) => ({ period, incomes: 0, expenses: 0, balance });

  it('média dos últimos meses', () => {
    expect(averageMonthlySavings([point('2026-07', 100_000), point('2026-08', 200_000)])).toBe(150_000);
  });

  it('considera apenas a janela mais recente', () => {
    const flow = [point('2026-01', 1_000_000), ...['02', '03', '04'].map((m) => point(`2026-${m}`, 30_000))];
    expect(averageMonthlySavings(flow, 3)).toBe(30_000);
  });

  it('nunca sugere aporte negativo e trata lista vazia', () => {
    expect(averageMonthlySavings([point('2026-07', -50_000)])).toBe(0);
    expect(averageMonthlySavings([])).toBe(0);
  });
});

describe('addMonths', () => {
  it('avança meses virando o ano', () => {
    const date = addMonths(new Date(2026, 10, 20), 3);
    expect([date.getFullYear(), date.getMonth()]).toEqual([2027, 1]);
  });
});
