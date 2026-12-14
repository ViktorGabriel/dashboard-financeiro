import { RefreshCw } from 'lucide-react';
import { useCallback, useMemo, useState } from 'react';
import { CashFlowChart } from '../components/CashFlowChart';
import { CategoryPieChart } from '../components/CategoryPieChart';
import { GoalSimulator } from '../components/GoalSimulator';
import { Header } from '../components/Header';
import { NewTransactionModal } from '../components/NewTransactionModal';
import { SummaryCards } from '../components/SummaryCards';
import { TransactionsPanel } from '../components/TransactionsPanel';
import { Alert } from '../components/ui/Alert';
import { useDashboardData } from '../hooks/useDashboardData';
import { createTransaction as createTransactionRequest, fetchDashboardData } from '../services/financeService';
import type { DashboardData, NewTransactionInput } from '../types/finance';
import { averageMonthlySavings } from '../utils/goalSimulator';
import { getCategories } from '../utils/transactionFilters';

interface DashboardProps {
  /** Injetáveis para testes de integração. */
  loadData?: () => Promise<DashboardData>;
  createTransaction?: (input: NewTransactionInput) => Promise<unknown>;
}

function DashboardSkeleton() {
  return (
    <div className="space-y-8 animate-pulse" aria-busy="true" aria-label="Carregando dashboard">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {[0, 1, 2].map((i) => <div key={i} className="h-44 rounded-2xl bg-slate-200/70 dark:bg-slate-800/70" />)}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {[0, 1].map((i) => <div key={i} className="h-80 rounded-2xl bg-slate-200/70 dark:bg-slate-800/70" />)}
      </div>
    </div>
  );
}

export function Dashboard({
  loadData = fetchDashboardData,
  createTransaction = createTransactionRequest,
}: DashboardProps) {
  const [showModal, setShowModal] = useState(false);
  const { status, data, error, reload } = useDashboardData(loadData);

  const categories = useMemo(() => (data ? getCategories(data.transactions) : []), [data]);
  const suggestedContribution = useMemo(() => (data ? averageMonthlySavings(data.cashFlow) : 0), [data]);

  const handleCreate = useCallback(async (input: NewTransactionInput) => {
    await createTransaction(input);
    reload();
  }, [createTransaction, reload]);

  const closeModal = useCallback(() => setShowModal(false), []);

  return (
    <div className="min-h-screen bg-slate-50/60 dark:bg-slate-950 text-slate-900 dark:text-slate-100 selection:bg-indigo-500 selection:text-white transition-colors duration-200">
      <Header onNewTransaction={() => setShowModal(true)} />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {error && (
          <Alert
            action={
              <button type="button" onClick={reload} className="inline-flex items-center gap-1 font-semibold underline cursor-pointer">
                <RefreshCw size={12} aria-hidden="true" /> Tentar novamente
              </button>
            }
          >
            {error}
          </Alert>
        )}

        {status === 'loading' && <DashboardSkeleton />}

        {data && (
          <div className={`space-y-8 transition-opacity ${status === 'refreshing' ? 'opacity-70' : ''}`} aria-busy={status === 'refreshing'}>
            <SummaryCards summary={data.summary} />

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <CashFlowChart data={data.cashFlow} />
              <CategoryPieChart data={data.categories} />
            </div>

            <GoalSimulator
              currentBalance={data.summary.balance}
              suggestedMonthlyContribution={suggestedContribution}
            />

            <TransactionsPanel transactions={data.transactions} />
          </div>
        )}
      </main>

      {showModal && (
        <NewTransactionModal onClose={closeModal} onSubmit={handleCreate} categories={categories} />
      )}
    </div>
  );
}
