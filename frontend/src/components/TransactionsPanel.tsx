import { ReceiptText } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { Transaction } from '../types/finance';
import { formatCurrency } from '../utils/formatters';
import {
  EMPTY_FILTERS,
  filterTransactions,
  getCategories,
  hasActiveFilters,
  summarizeTransactions,
  type TransactionFilters,
} from '../utils/transactionFilters';
import { ExportMenu } from './ExportMenu';
import { TransactionFiltersBar } from './TransactionFiltersBar';
import { TransactionTable } from './TransactionTable';
import { EmptyState } from './ui/EmptyState';
import { Panel } from './ui/Panel';

interface TransactionsPanelProps {
  transactions: Transaction[];
}

/** Orquestra filtros, exportação e tabela. Filtra no cliente: a lista já pertence ao usuário. */
export function TransactionsPanel({ transactions }: TransactionsPanelProps) {
  const [filters, setFilters] = useState<TransactionFilters>(EMPTY_FILTERS);

  // Categorias derivadas da lista COMPLETA, para o seletor não "encolher" ao filtrar.
  const categories = useMemo(() => getCategories(transactions), [transactions]);
  const visible = useMemo(() => filterTransactions(transactions, filters), [transactions, filters]);
  const totals = useMemo(() => summarizeTransactions(visible), [visible]);
  const filtering = hasActiveFilters(filters);

  return (
    <Panel
      title="Histórico de Transações"
      subtitle="Acompanhe, filtre e exporte suas movimentações"
      actions={<ExportMenu transactions={visible} filters={filters} />}
      titleId="transactions-title"
    >
      <div className="mb-5">
        <TransactionFiltersBar
          filters={filters}
          categories={categories}
          onChange={setFilters}
          onClear={() => setFilters(EMPTY_FILTERS)}
        />
      </div>

      {visible.length === 0 ? (
        <EmptyState
          icon={<ReceiptText size={24} />}
          title="Nenhuma transação encontrada"
          description={
            filtering
              ? 'Tente ajustar os filtros ou adicione uma nova movimentação.'
              : 'Adicione sua primeira movimentação pelo botão "Nova Transação".'
          }
        />
      ) : (
        <>
          <TransactionTable transactions={visible} />
          <p
            aria-live="polite"
            className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500 dark:text-slate-400 tabular-nums"
          >
            <span>
              <strong className="text-slate-700 dark:text-slate-200">{totals.count}</strong>{' '}
              {totals.count === 1 ? 'transação' : 'transações'}
              {filtering && ` de ${transactions.length}`}
            </span>
            <span className="text-emerald-600 dark:text-emerald-400">Receitas {formatCurrency(totals.incomes)}</span>
            <span className="text-rose-600 dark:text-rose-400">Despesas {formatCurrency(totals.expenses)}</span>
            <span>Saldo {formatCurrency(totals.balance)}</span>
          </p>
        </>
      )}
    </Panel>
  );
}
