import type { ReactNode } from 'react';

interface PanelProps {
  title: string;
  subtitle?: string;
  /** Elemento exibido à direita do título (badge, botões, filtros). */
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
  titleId?: string;
}

/** Card padrão do dashboard: título, subtítulo opcional, ações e conteúdo. */
export function Panel({ title, subtitle, actions, children, className = '', titleId }: PanelProps) {
  return (
    <section
      aria-labelledby={titleId}
      className={`rounded-2xl bg-white dark:bg-slate-900/90 p-6 shadow-sm border border-slate-200/80 dark:border-slate-800 transition-colors ${className}`}
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
        <div>
          <h2 id={titleId} className="text-sm font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200">
            {title}
          </h2>
          {subtitle && <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">{subtitle}</p>}
        </div>
        {actions}
      </div>
      {children}
    </section>
  );
}

export function Badge({ children }: { children: ReactNode }) {
  return (
    <span className="self-start sm:self-auto px-2.5 py-1 rounded-full text-[11px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200/60 dark:border-slate-700/60">
      {children}
    </span>
  );
}
