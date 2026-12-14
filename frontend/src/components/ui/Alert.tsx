import type { ReactNode } from 'react';

interface AlertProps {
  children: ReactNode;
  action?: ReactNode;
}

/** Mensagem de erro anunciada por leitores de tela. */
export function Alert({ children, action }: AlertProps) {
  return (
    <div
      role="alert"
      className="flex items-center justify-between gap-3 bg-rose-50 dark:bg-rose-950/40 border border-rose-200/80 dark:border-rose-800/50 text-rose-700 dark:text-rose-300 px-3.5 py-2.5 rounded-xl text-xs font-medium"
    >
      <span>{children}</span>
      {action}
    </div>
  );
}
