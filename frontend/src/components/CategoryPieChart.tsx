import { Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip, type TooltipContentProps } from 'recharts';
import type { CategoryBreakdown } from '../types/finance';
import { formatCurrency } from '../utils/formatters';
import { ChartTooltip } from './ui/ChartTooltip';
import { EmptyState } from './ui/EmptyState';
import { Badge, Panel } from './ui/Panel';

interface CategoryPieChartProps {
  data: CategoryBreakdown[];
}

const CATEGORY_COLORS = [
  '#6366f1', // Indigo
  '#10b981', // Emerald
  '#f43f5e', // Rose
  '#f59e0b', // Amber
  '#8b5cf6', // Violet
  '#0ea5e9', // Sky
  '#ec4899', // Pink
  '#14b8a6', // Teal
];

const colorAt = (index: number) => CATEGORY_COLORS[index % CATEGORY_COLORS.length];

function formatPercentage(value: number): string {
  return `${value.toLocaleString('pt-BR', { maximumFractionDigits: 1 })}%`;
}

function PieTooltip({ active, payload, data }: Partial<TooltipContentProps> & { data: CategoryBreakdown[] }) {
  if (!active || !payload?.length) return null;
  const name = String(payload[0].name);
  const index = data.findIndex((d) => d.category === name);
  if (index === -1) return null;
  return (
    <ChartTooltip
      title={name}
      rows={[
        { label: 'Total', value: formatCurrency(data[index].total), color: colorAt(index) },
        { label: 'Representação', value: formatPercentage(data[index].percentage) },
      ]}
    />
  );
}

function legendFormatter(data: CategoryBreakdown[]) {
  return function formatLegend(value: string) {
    const percentage = data.find((d) => d.category === value)?.percentage ?? 0;
    return (
      <span className="text-xs text-slate-600 dark:text-slate-300 font-medium">
        {value}{' '}
        <span className="text-slate-400 dark:text-slate-500 font-normal">({formatPercentage(percentage)})</span>
      </span>
    );
  };
}

export function CategoryPieChart({ data }: CategoryPieChartProps) {
  const description = data.map((d) => `${d.category}: ${formatPercentage(d.percentage)}`).join('; ');

  return (
    <Panel
      title="Despesas por Categoria"
      subtitle="Distribuição percentual de saídas"
      actions={<Badge>Distribuição</Badge>}
      titleId="categories-title"
    >
      {data.length === 0 ? (
        <EmptyState title="Nenhuma despesa registrada ainda." />
      ) : (
        <figure aria-label={`Gráfico de despesas por categoria. ${description}`} className="m-0">
          <ResponsiveContainer width="100%" height={260} initialDimension={{ width: 520, height: 260 }}>
            <PieChart>
              <Pie
                data={data}
                dataKey="total"
                nameKey="category"
                cx="50%"
                cy="50%"
                innerRadius={65}
                outerRadius={95}
                paddingAngle={4}
                strokeWidth={0}
              >
                {data.map((entry, index) => (
                  <Cell key={entry.category} fill={colorAt(index)} className="transition-all hover:opacity-80 cursor-pointer" />
                ))}
              </Pie>
              <Tooltip content={<PieTooltip data={data} />} />
              <Legend
                formatter={legendFormatter(data)}
                iconType="circle"
                iconSize={8}
                wrapperStyle={{ paddingTop: '8px' }}
              />
            </PieChart>
          </ResponsiveContainer>
        </figure>
      )}
    </Panel>
  );
}
