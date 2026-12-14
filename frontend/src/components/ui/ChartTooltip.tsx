import type { ReactNode } from 'react';

export interface ChartTooltipRow {
  label: string;
  value: string;
  color?: string;
}

interface ChartTooltipProps {
  title?: ReactNode;
  rows: ChartTooltipRow[];
}

/** Tooltip escuro compartilhado pelos gráficos. */
export function ChartTooltip({ title, rows }: ChartTooltipProps) {
  return (
    <div className="bg-slate-900/95 dark:bg-slate-950/95 backdrop-blur-sm border border-slate-800 text-white px-3.5 py-2.5 rounded-xl shadow-xl text-xs space-y-1.5">
      {title && <p className="font-semibold text-slate-300 border-b border-slate-800 pb-1">{title}</p>}
      {rows.map((row) => (
        <div key={row.label} className="flex items-center justify-between gap-4">
          <span className="flex items-center gap-1.5 text-slate-400">
            {row.color && <span className="w-2 h-2 rounded-full" style={{ backgroundColor: row.color }} />}
            {row.label}:
          </span>
          <span className="font-bold text-white tabular-nums">{row.value}</span>
        </div>
      ))}
    </div>
  );
}
