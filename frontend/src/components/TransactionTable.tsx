import { ArrowDownLeft, ArrowUpRight } from 'lucide-react';
import type { Transaction } from '../types/finance';
import { formatCurrency, formatDate } from '../utils/formatters';

interface TransactionTableProps {
  transactions: Transaction[];
}

/** Tabela puramente presentacional: recebe a lista já filtrada. */
export function TransactionTable({ transactions }: TransactionTableProps) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <caption className="sr-only">Histórico de transações</caption>
        <thead>
          <tr className="text-left text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 border-b border-slate-100 dark:border-slate-800">
            <th scope="col" className="pb-3 pl-2">Descrição</th>
            <th scope="col" className="pb-3">Categoria</th>
            <th scope="col" className="pb-3">Tipo</th>
            <th scope="col" className="pb-3 text-right">Valor</th>
            <th scope="col" className="pb-3 text-right pr-2">Data</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-50 dark:divide-slate-800/60">
          {transactions.map((t) => {
            const isIncome = t.type === 'INCOME';
            return (
              <tr key={t.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/50 transition-colors group">
                <td className="py-3.5 pl-2">
                  <div className="flex items-center gap-3">
                    <div
                      aria-hidden="true"
                      className={`p-2 rounded-xl text-xs flex items-center justify-center ${
                        isIncome
                          ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400'
                          : 'bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400'
                      }`}
                    >
                      {isIncome ? <ArrowUpRight size={15} /> : <ArrowDownLeft size={15} />}
                    </div>
                    <span className="font-semibold text-slate-800 dark:text-slate-200 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                      {t.title}
                    </span>
                  </div>
                </td>
                <td className="py-3.5">
                  <span className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-medium bg-slate-100/80 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200/50 dark:border-slate-700/60">
                    {t.category}
                  </span>
                </td>
                <td className="py-3.5">
                  <span
                    className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${
                      isIncome
                        ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-200/60 dark:border-emerald-800/50'
                        : 'bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border-rose-200/60 dark:border-rose-800/50'
                    }`}
                  >
                    <span className={`w-1.5 h-1.5 rounded-full ${isIncome ? 'bg-emerald-500' : 'bg-rose-500'}`} />
                    {isIncome ? 'Receita' : 'Despesa'}
                  </span>
                </td>
                <td
                  className={`py-3.5 text-right font-bold tabular-nums whitespace-nowrap ${
                    isIncome ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
                  }`}
                >
                  {isIncome ? '+' : '-'}{formatCurrency(t.amount)}
                </td>
                <td className="py-3.5 text-slate-400 dark:text-slate-500 text-xs text-right pr-2 tabular-nums">
                  <time dateTime={t.createdAt}>{formatDate(t.createdAt)}</time>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
