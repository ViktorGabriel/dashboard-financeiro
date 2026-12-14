import type { CashFlowPoint } from '../types/finance';

/** Limite de projeção: 50 anos. Acima disso a meta é considerada inalcançável. */
export const MAX_SIMULATION_MONTHS = 600;

export interface GoalSimulationInput {
  /** Valor da meta, em centavos. */
  target: number;
  /** Valor já guardado, em centavos. */
  initial: number;
  /** Aporte ao fim de cada mês, em centavos. */
  monthlyContribution: number;
  /** Rentabilidade anual em % (ex.: 10.5). */
  annualRatePercent: number;
}

export interface TimelinePoint {
  month: number;
  balance: number;
  contributed: number;
}

export type GoalStatus = 'already-reached' | 'reachable' | 'unreachable';

export interface GoalSimulationResult {
  status: GoalStatus;
  /** Meses até atingir a meta (0 se já atingida; null se inalcançável). */
  months: number | null;
  finalBalance: number;
  /** Total aportado (inicial + aportes), em centavos. */
  totalContributed: number;
  /** Rendimentos acumulados, em centavos. */
  totalInterest: number;
  /** Evolução mês a mês (inclui o mês 0). */
  timeline: TimelinePoint[];
}

/** Converte taxa anual efetiva em taxa mensal equivalente: (1 + a)^(1/12) − 1. */
export function monthlyRateFromAnnual(annualRatePercent: number): number {
  return (1 + annualRatePercent / 100) ** (1 / 12) - 1;
}

export function validateGoalInput(input: GoalSimulationInput): string | null {
  if (!Number.isFinite(input.target) || input.target <= 0) return 'Informe uma meta maior que zero.';
  if (!Number.isFinite(input.initial) || input.initial < 0) return 'O valor guardado não pode ser negativo.';
  if (!Number.isFinite(input.monthlyContribution) || input.monthlyContribution < 0) {
    return 'O aporte mensal não pode ser negativo.';
  }
  if (!Number.isFinite(input.annualRatePercent) || input.annualRatePercent < 0 || input.annualRatePercent > 100) {
    return 'A rentabilidade anual deve estar entre 0% e 100%.';
  }
  return null;
}

/**
 * Simula mês a mês a evolução do patrimônio até atingir a meta:
 * saldo(m) = saldo(m−1) × (1 + i) + aporte. Juros compostos com aporte no fim do mês.
 */
export function simulateGoal(input: GoalSimulationInput): GoalSimulationResult {
  const error = validateGoalInput(input);
  if (error) throw new RangeError(error);

  const { target, initial, monthlyContribution } = input;
  const rate = monthlyRateFromAnnual(input.annualRatePercent);
  const timeline: TimelinePoint[] = [{ month: 0, balance: initial, contributed: initial }];

  if (initial >= target) {
    return {
      status: 'already-reached', months: 0, finalBalance: initial,
      totalContributed: initial, totalInterest: 0, timeline,
    };
  }

  let balance = initial;
  let contributed = initial;

  for (let month = 1; month <= MAX_SIMULATION_MONTHS; month++) {
    balance = balance * (1 + rate) + monthlyContribution;
    contributed += monthlyContribution;
    timeline.push({ month, balance: Math.round(balance), contributed });

    if (balance >= target) {
      return {
        status: 'reachable',
        months: month,
        finalBalance: Math.round(balance),
        totalContributed: contributed,
        totalInterest: Math.round(balance) - contributed,
        timeline,
      };
    }
  }

  return {
    status: 'unreachable',
    months: null,
    finalBalance: Math.round(balance),
    totalContributed: contributed,
    totalInterest: Math.round(balance) - contributed,
    timeline,
  };
}

/**
 * Aporte mensal necessário para atingir a meta em `months` meses (fórmula do valor futuro):
 * PMT = (FV − PV·(1+i)^n) · i / ((1+i)^n − 1); com i = 0, PMT = (FV − PV) / n.
 * Arredonda para cima (em centavos) para garantir que a meta seja alcançada.
 */
export function requiredMonthlyContribution(
  input: Omit<GoalSimulationInput, 'monthlyContribution'> & { months: number },
): number {
  const { target, initial, months } = input;
  if (!Number.isInteger(months) || months <= 0) throw new RangeError('O prazo deve ser um número inteiro de meses.');

  const rate = monthlyRateFromAnnual(input.annualRatePercent);
  const growth = (1 + rate) ** months;
  const missing = target - initial * growth;
  if (missing <= 0) return 0;

  const payment = rate === 0 ? missing / months : (missing * rate) / (growth - 1);
  return Math.ceil(payment - 1e-9);
}

/**
 * Média do saldo líquido mensal dos últimos `lastMonths` meses — sugestão de aporte
 * baseada no histórico real do usuário. Nunca negativa.
 */
export function averageMonthlySavings(cashFlow: readonly CashFlowPoint[], lastMonths = 6): number {
  const recent = cashFlow.slice(-lastMonths);
  if (recent.length === 0) return 0;
  const average = recent.reduce((sum, point) => sum + point.balance, 0) / recent.length;
  return Math.max(0, Math.round(average));
}

/** Data estimada de conclusão, `months` meses após `from`. */
export function addMonths(from: Date, months: number): Date {
  return new Date(from.getFullYear(), from.getMonth() + months, 1);
}
