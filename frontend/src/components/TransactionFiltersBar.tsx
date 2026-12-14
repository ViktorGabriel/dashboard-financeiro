import { Search, X } from 'lucide-react';
import type { TransactionType } from '../types/finance';
import { hasActiveFilters, type TransactionFilters } from '../utils/transactionFilters';
import { compactInputClass } from './ui/styles';

interface TransactionFiltersBarProps {
  filters: TransactionFilters;
  categories: string[];
  onChange: (filters: TransactionFilters) => void;
  onClear: () => void;
}

export function TransactionFiltersBar({ filters, categories, onChange, onClear }: TransactionFiltersBarProps) {
  const update = <K extends keyof TransactionFilters>(key: K, value: TransactionFilters[K]) =>
    onChange({ ...filters, [key]: value });

  const dateRangeInvalid = filters.startDate !== '' && filters.endDate !== '' && filters.startDate > filters.endDate;

  return (
    <search aria-label="Filtros de transações" className="block space-y-2">
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative flex-1 min-w-[180px]">
          <Search size={14} aria-hidden="true" className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
          <input
            type="search"
            aria-label="Buscar por descrição ou categoria"
            placeholder="Buscar descrição ou categoria..."
            value={filters.search}
            onChange={(e) => update('search', e.target.value)}
            className={`${compactInputClass} w-full pl-8`}
          />
        </div>

        <select
          aria-label="Filtrar por tipo"
          value={filters.type}
          onChange={(e) => update('type', e.target.value as TransactionType | 'ALL')}
          className={`${compactInputClass} cursor-pointer`}
        >
          <option value="ALL">Todos os Tipos</option>
          <option value="INCOME">Receitas</option>
          <option value="EXPENSE">Despesas</option>
        </select>

        <select
          aria-label="Filtrar por categoria"
          value={filters.category}
          onChange={(e) => update('category', e.target.value)}
          className={`${compactInputClass} cursor-pointer`}
        >
          <option value="">Todas as Categorias</option>
          {categories.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>

        <input
          type="date"
          aria-label="Data inicial"
          value={filters.startDate}
          max={filters.endDate || undefined}
          onChange={(e) => update('startDate', e.target.value)}
          className={compactInputClass}
        />
        <input
          type="date"
          aria-label="Data final"
          value={filters.endDate}
          min={filters.startDate || undefined}
          onChange={(e) => update('endDate', e.target.value)}
          className={compactInputClass}
        />

        {hasActiveFilters(filters) && (
          <button
            type="button"
            onClick={onClear}
            className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-indigo-600 dark:text-slate-400 dark:hover:text-indigo-400 px-2 py-2 rounded-xl cursor-pointer"
          >
            <X size={14} aria-hidden="true" /> Limpar filtros
          </button>
        )}
      </div>
      {dateRangeInvalid && (
        <p role="alert" className="text-[11px] font-medium text-rose-600 dark:text-rose-400">
          A data inicial é posterior à data final — nenhum resultado será exibido.
        </p>
      )}
    </search>
  );
}
