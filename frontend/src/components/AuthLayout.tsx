import { ArrowRight, LayoutDashboard } from 'lucide-react';
import type { FormEvent, ReactNode } from 'react';
import { Alert } from './ui/Alert';
import { ThemeToggle } from './ui/ThemeToggle';
import { primaryButtonClass } from './ui/styles';

interface AuthLayoutProps {
  title: string;
  subtitle: string;
  error?: string;
  submitLabel: string;
  loadingLabel: string;
  loading: boolean;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  /** Campos do formulário. */
  children: ReactNode;
  /** Rodapé (ex.: link para alternar entre login e cadastro). */
  footer: ReactNode;
}

/** Estrutura compartilhada pelas telas de Login e Cadastro. */
export function AuthLayout({
  title, subtitle, error, submitLabel, loadingLabel, loading, onSubmit, children, footer,
}: AuthLayoutProps) {
  return (
    <div className="min-h-screen bg-slate-50/60 dark:bg-slate-950 flex items-center justify-center p-4 selection:bg-indigo-500 selection:text-white transition-colors duration-200">
      <main className="bg-white dark:bg-slate-900 rounded-3xl shadow-xl shadow-slate-200/60 dark:shadow-none border border-slate-200/80 dark:border-slate-800 w-full max-w-md p-8 sm:p-10 relative">
        <ThemeToggle className="absolute top-6 right-6" />

        <div className="flex flex-col items-center text-center mb-8">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-indigo-600 to-violet-500 flex items-center justify-center text-white shadow-md shadow-indigo-500/25 mb-4">
            <LayoutDashboard size={26} className="stroke-[2.2]" aria-hidden="true" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">{title}</h1>
          <p className="text-xs text-slate-400 dark:text-slate-500 font-medium tracking-wide uppercase mt-1">{subtitle}</p>
        </div>

        {error && <div className="mb-5"><Alert>{error}</Alert></div>}

        <form onSubmit={onSubmit} className="space-y-4">
          {children}
          <button type="submit" disabled={loading} className={`${primaryButtonClass} w-full py-2.5 text-sm mt-2`}>
            <span>{loading ? loadingLabel : submitLabel}</span>
            <ArrowRight size={16} aria-hidden="true" />
          </button>
        </form>

        <p className="text-center text-xs text-slate-500 dark:text-slate-400 mt-6">{footer}</p>
      </main>
    </div>
  );
}

export function AuthSwitchLink({ children, onClick }: { children: ReactNode; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 font-bold hover:underline cursor-pointer"
    >
      {children}
    </button>
  );
}
