import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis, type TooltipContentProps } from 'recharts';
import { useTheme } from '../hooks/useTheme';
import type { CashFlowPoint } from '../types/finance';
import { formatAxisTick, formatCurrency, formatPeriod } from '../utils/formatters';
import { ChartTooltip } from './ui/ChartTooltip';
import { EmptyState } from './ui/EmptyState';
import { Badge, Panel } from './ui/Panel';
import { chartPalette } from './ui/styles';

interface CashFlowChartProps {
  data: CashFlowPoint[];
}

const SERIES = [
  { key: 'incomes', name: 'Receitas', color: '#10b981' },
  { key: 'expenses', name: 'Despesas', color: '#f43f5e' },
] as const;

function CashFlowTooltip({ active, payload, label }: TooltipContentProps) {
  if (!active || !payload?.length) return null;
  return (
    <ChartTooltip
      title={formatPeriod(String(label))}
      rows={payload.map((entry) => ({
        label: String(entry.name),
        value: formatCurrency(Number(entry.value)),
        color: entry.color,
      }))}
    />
  );
}

function describe(data: CashFlowPoint[]): string {
  return data
    .map((p) => `${formatPeriod(p.period)}: receitas ${formatCurrency(p.incomes)}, despesas ${formatCurrency(p.expenses)}`)
    .join('; ');
}

export function CashFlowChart({ data }: CashFlowChartProps) {
  const { theme } = useTheme();
  const palette = chartPalette(theme === 'dark');

  return (
    <Panel
      title="Fluxo de Caixa Mensal"
      subtitle="Comparativo de entradas e saídas"
      actions={<Badge>Mensal</Badge>}
      titleId="cash-flow-title"
    >
      {data.length === 0 ? (
        <EmptyState title="Nenhum dado disponível ainda." />
      ) : (
        <figure aria-label={`Gráfico de fluxo de caixa. ${describe(data)}`} className="m-0">
          <ResponsiveContainer width="100%" height={260} initialDimension={{ width: 520, height: 260 }}>
            <BarChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }} barGap={6}>
              <CartesianGrid strokeDasharray="3 3" stroke={palette.grid} vertical={false} />
              <XAxis
                dataKey="period"
                tickFormatter={formatPeriod}
                tick={{ fontSize: 11, fill: palette.tick }}
                axisLine={{ stroke: palette.axis }}
                tickLine={false}
              />
              <YAxis
                tickFormatter={formatAxisTick}
                tick={{ fontSize: 11, fill: palette.tick }}
                axisLine={false}
                tickLine={false}
                width={72}
              />
              <Tooltip content={CashFlowTooltip} cursor={{ fill: palette.cursor }} />
              <Legend iconType="circle" iconSize={8} wrapperStyle={{ paddingTop: '12px', fontSize: '12px', color: palette.tick }} />
              {SERIES.map((s) => (
                <Bar key={s.key} dataKey={s.key} name={s.name} fill={s.color} radius={[6, 6, 0, 0]} maxBarSize={32} />
              ))}
            </BarChart>
          </ResponsiveContainer>
        </figure>
      )}
    </Panel>
  );
}
