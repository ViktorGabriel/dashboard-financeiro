import { CalendarClock, PiggyBank, Target, TrendingUp } from 'lucide-react';
import { useId, useMemo, useState, type ReactNode } from 'react';
import { Area, AreaChart, CartesianGrid, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis, type TooltipContentProps } from 'recharts';
import { useTheme } from '../hooks/useTheme';
import { centsToInputValue, parseCurrencyToCents, parsePercentage } from '../utils/currency';
import { formatAxisTick, formatCurrency, formatDuration, formatMonthYear } from '../utils/formatters';
import {
  addMonths,
  requiredMonthlyContribution,
  simulateGoal,
  validateGoalInput,
  type GoalSimulationInput,
  type GoalSimulationResult,
  type TimelinePoint,
} from '../utils/goalSimulator';
import { Alert } from './ui/Alert';
import { ChartTooltip } from './ui/ChartTooltip';
import { EmptyState } from './ui/EmptyState';
import { Panel } from './ui/Panel';
import { TextField } from './ui/TextField';
import { chartPalette } from './ui/styles';

interface GoalSimulatorProps {
  /** Saldo atual do usuário (centavos) — sugestão para "valor já guardado". */
  currentBalance: number;
  /** Economia média mensal (centavos) — sugestão para o aporte. */
  suggestedMonthlyContribution: number;
  /** Data de referência para a previsão (injetável em testes). */
  now?: Date;
}

interface FormState {
  target: string;
  initial: string;
  monthly: string;
  rate: string;
  deadline: string;
}

/** Campos sugeridos a partir dos dados do usuário: `null` = ainda não editado. */
type EditableForm = Omit<FormState, 'initial' | 'monthly'> & {
  initial: string | null;
  monthly: string | null;
};

const suggestion = (cents: number) => (cents > 0 ? centsToInputValue(cents) : '');

type ParsedForm =
  | { kind: 'empty' }
  | { kind: 'invalid'; message: string }
  | { kind: 'valid'; input: GoalSimulationInput; deadlineMonths: number | null };

const MAX_CHART_POINTS = 120;

function parseForm(form: FormState): ParsedForm {
  if (form.target.trim() === '') return { kind: 'empty' };

  const target = parseCurrencyToCents(form.target);
  if (target === null) return { kind: 'invalid', message: 'Valor da meta inválido. Use o formato 10.000,00.' };

  const initial = form.initial.trim() === '' ? 0 : parseCurrencyToCents(form.initial);
  if (initial === null) return { kind: 'invalid', message: 'Valor já guardado inválido.' };

  const monthly = form.monthly.trim() === '' ? 0 : parseCurrencyToCents(form.monthly);
  if (monthly === null) return { kind: 'invalid', message: 'Aporte mensal inválido.' };

  const rate = form.rate.trim() === '' ? 0 : parsePercentage(form.rate);
  if (rate === null) return { kind: 'invalid', message: 'Rentabilidade anual inválida.' };

  let deadlineMonths: number | null = null;
  if (form.deadline.trim() !== '') {
    const value = Number(form.deadline);
    if (!Number.isInteger(value) || value <= 0 || value > 600) {
      return { kind: 'invalid', message: 'O prazo deve ser um número inteiro de 1 a 600 meses.' };
    }
    deadlineMonths = value;
  }

  const input: GoalSimulationInput = { target, initial, monthlyContribution: monthly, annualRatePercent: rate };
  const error = validateGoalInput(input);
  return error ? { kind: 'invalid', message: error } : { kind: 'valid', input, deadlineMonths };
}

function sampleTimeline(timeline: TimelinePoint[]): TimelinePoint[] {
  if (timeline.length <= MAX_CHART_POINTS) return timeline;
  const step = Math.ceil(timeline.length / MAX_CHART_POINTS);
  const sampled = timeline.filter((_, i) => i % step === 0);
  const last = timeline[timeline.length - 1];
  return sampled[sampled.length - 1] === last ? sampled : [...sampled, last];
}

function ProjectionTooltip({ active, payload, label }: TooltipContentProps) {
  if (!active || !payload?.length) return null;
  return (
    <ChartTooltip
      title={`Mês ${String(label)}`}
      rows={payload.map((entry) => ({
        label: String(entry.name),
        value: formatCurrency(Number(entry.value)),
        color: entry.color,
      }))}
    />
  );
}

function Stat({ icon, label, value }: { icon: ReactNode; label: string; value: string }) {
  return (
    <div className="rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/40 p-3">
      <dt className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
        {icon}
        {label}
      </dt>
      <dd className="mt-1 text-sm font-bold text-slate-800 dark:text-slate-100 tabular-nums">{value}</dd>
    </div>
  );
}

function Headline({ result, now }: { result: GoalSimulationResult; now: Date }) {
  if (result.status === 'already-reached') {
    return <>🎉 Meta já atingida! Você já tem <strong>{formatCurrency(result.finalBalance)}</strong> guardado.</>;
  }
  if (result.status === 'unreachable' || result.months === null) {
    return <>Com esses valores a meta não é atingida em 50 anos. Aumente o aporte mensal ou a rentabilidade.</>;
  }
  return (
    <>
      Você atinge a meta em <strong>{formatDuration(result.months)}</strong>
      {' '}— previsão para <strong>{formatMonthYear(addMonths(now, result.months))}</strong>.
    </>
  );
}

export function GoalSimulator({ currentBalance, suggestedMonthlyContribution, now = new Date() }: GoalSimulatorProps) {
  const { theme } = useTheme();
  const palette = chartPalette(theme === 'dark');
  const resultId = useId();

  const [edited, setEdited] = useState<EditableForm>({
    target: '', initial: null, monthly: null, rate: '', deadline: '',
  });

  // Enquanto o usuário não edita, os campos acompanham o saldo e a economia média atuais
  // (que mudam quando novas transações são cadastradas).
  const form: FormState = {
    ...edited,
    initial: edited.initial ?? suggestion(currentBalance),
    monthly: edited.monthly ?? suggestion(suggestedMonthlyContribution),
  };

  const set = (key: keyof FormState) => (e: { target: { value: string } }) =>
    setEdited((prev) => ({ ...prev, [key]: e.target.value }));

  const { target, initial, monthly, rate, deadline } = form;
  const parsed = useMemo(
    () => parseForm({ target, initial, monthly, rate, deadline }),
    [target, initial, monthly, rate, deadline],
  );

  const simulation = useMemo(() => {
    if (parsed.kind !== 'valid') return null;
    const result = simulateGoal(parsed.input);
    const required = parsed.deadlineMonths
      ? requiredMonthlyContribution({ ...parsed.input, months: parsed.deadlineMonths })
      : null;
    return { result, required, deadlineMonths: parsed.deadlineMonths, input: parsed.input };
  }, [parsed]);

  const progress = parsed.kind === 'valid'
    ? Math.min(100, (parsed.input.initial / parsed.input.target) * 100)
    : 0;

  return (
    <Panel
      title="Simulador de Metas"
      subtitle="Descubra quando você alcança seu objetivo com juros compostos"
      titleId="goal-simulator-title"
    >
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        <form className="lg:col-span-2 space-y-4" onSubmit={(e) => e.preventDefault()} aria-describedby={resultId}>
          <TextField
            label="Valor da meta"
            prefix="R$"
            inputMode="decimal"
            placeholder="10.000,00"
            value={form.target}
            onChange={set('target')}
          />
          <TextField
            label="Valor já guardado"
            prefix="R$"
            inputMode="decimal"
            placeholder="0,00"
            value={form.initial}
            onChange={set('initial')}
            hint={`Seu saldo atual: ${formatCurrency(currentBalance)}`}
          />
          <TextField
            label="Aporte mensal"
            prefix="R$"
            inputMode="decimal"
            placeholder="0,00"
            value={form.monthly}
            onChange={set('monthly')}
            hint={`Sua economia média mensal: ${formatCurrency(suggestedMonthlyContribution)}`}
          />
          <div className="grid grid-cols-2 gap-3">
            <TextField
              label="Rentab. anual (%)"
              inputMode="decimal"
              placeholder="0"
              value={form.rate}
              onChange={set('rate')}
            />
            <TextField
              label="Prazo (meses)"
              inputMode="numeric"
              placeholder="Opcional"
              value={form.deadline}
              onChange={set('deadline')}
            />
          </div>
        </form>

        <div id={resultId} className="lg:col-span-3" aria-live="polite">
          {parsed.kind === 'empty' && (
            <EmptyState
              icon={<Target size={24} />}
              title="Defina o valor da meta para ver a projeção"
              description="Usamos seu saldo e sua economia média como ponto de partida."
            />
          )}

          {parsed.kind === 'invalid' && <Alert>{parsed.message}</Alert>}

          {simulation && (
            <div className="space-y-4">
              <p className="text-sm text-slate-700 dark:text-slate-200" data-testid="goal-headline">
                <Headline result={simulation.result} now={now} />
              </p>

              <div>
                <div className="flex justify-between text-[11px] font-semibold text-slate-400 dark:text-slate-500 mb-1">
                  <span>Progresso atual</span>
                  <span className="tabular-nums">{progress.toFixed(1).replace('.', ',')}%</span>
                </div>
                <progress
                  aria-label="Progresso da meta"
                  max={100}
                  value={Math.round(progress * 10) / 10}
                  className="block w-full h-2 overflow-hidden rounded-full appearance-none bg-slate-100 dark:bg-slate-800 [&::-webkit-progress-bar]:bg-slate-100 dark:[&::-webkit-progress-bar]:bg-slate-800 [&::-webkit-progress-value]:bg-indigo-500 [&::-webkit-progress-value]:rounded-full [&::-moz-progress-bar]:bg-indigo-500 [&::-moz-progress-bar]:rounded-full"
                />
              </div>

              <dl className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                <Stat icon={<PiggyBank size={12} />} label="Total aportado" value={formatCurrency(simulation.result.totalContributed)} />
                <Stat icon={<TrendingUp size={12} />} label="Rendimentos" value={formatCurrency(simulation.result.totalInterest)} />
                <Stat icon={<Target size={12} />} label="Saldo final" value={formatCurrency(simulation.result.finalBalance)} />
              </dl>

              {simulation.required !== null && simulation.deadlineMonths !== null && (
                <p className="flex items-start gap-2 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-100 dark:border-indigo-900/60 px-3.5 py-2.5 text-xs text-indigo-800 dark:text-indigo-200" data-testid="goal-required">
                  <CalendarClock size={14} className="mt-0.5 shrink-0" aria-hidden="true" />
                  <span>
                    {simulation.required === 0
                      ? <>Você atinge a meta em {formatDuration(simulation.deadlineMonths)} sem novos aportes.</>
                      : (
                        <>
                          Para atingir a meta em <strong>{formatDuration(simulation.deadlineMonths)}</strong>, aporte{' '}
                          <strong>{formatCurrency(simulation.required)}</strong> por mês
                          {simulation.input.monthlyContribution > 0 && (
                            simulation.required > simulation.input.monthlyContribution
                              ? ` (${formatCurrency(simulation.required - simulation.input.monthlyContribution)} a mais que o atual).`
                              : ' — seu aporte atual já é suficiente.'
                          )}
                        </>
                      )}
                  </span>
                </p>
              )}

              {simulation.result.status === 'reachable' && (
                <figure aria-label="Projeção da evolução do patrimônio até a meta" className="m-0">
                  <ResponsiveContainer width="100%" height={200} initialDimension={{ width: 520, height: 200 }}>
                    <AreaChart data={sampleTimeline(simulation.result.timeline)} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                      <defs>
                        <linearGradient id="goalBalance" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#6366f1" stopOpacity={0.35} />
                          <stop offset="100%" stopColor="#6366f1" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke={palette.grid} vertical={false} />
                      <XAxis dataKey="month" tick={{ fontSize: 11, fill: palette.tick }} axisLine={{ stroke: palette.axis }} tickLine={false} />
                      <YAxis tickFormatter={formatAxisTick} tick={{ fontSize: 11, fill: palette.tick }} axisLine={false} tickLine={false} width={72} />
                      <Tooltip content={ProjectionTooltip} />
                      <ReferenceLine y={simulation.input.target} stroke="#f59e0b" strokeDasharray="4 4" label={{ value: 'Meta', fill: '#f59e0b', fontSize: 11, position: 'insideTopLeft' }} />
                      <Area type="monotone" dataKey="balance" name="Patrimônio" stroke="#6366f1" strokeWidth={2} fill="url(#goalBalance)" />
                      <Area type="monotone" dataKey="contributed" name="Aportado" stroke="#94a3b8" strokeWidth={1.5} strokeDasharray="4 4" fill="none" />
                    </AreaChart>
                  </ResponsiveContainer>
                </figure>
              )}
            </div>
          )}
        </div>
      </div>
    </Panel>
  );
}
