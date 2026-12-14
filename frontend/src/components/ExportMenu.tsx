import { FileJson, FileSpreadsheet } from 'lucide-react';
import type { Transaction } from '../types/finance';
import { exportTransactions, type ExportFormat } from '../utils/exportData';
import type { TransactionFilters } from '../utils/transactionFilters';
import { secondaryButtonClass } from './ui/styles';

interface ExportMenuProps {
  transactions: Transaction[];
  filters?: TransactionFilters;
  /** Injetável para testes; padrão dispara o download no navegador. */
  onExport?: (format: ExportFormat, transactions: Transaction[], filters?: TransactionFilters) => void;
}

const OPTIONS: { format: ExportFormat; label: string; Icon: typeof FileJson }[] = [
  { format: 'csv', label: 'CSV', Icon: FileSpreadsheet },
  { format: 'json', label: 'JSON', Icon: FileJson },
];

/** Exporta exatamente as transações visíveis (respeitando os filtros ativos). */
export function ExportMenu({ transactions, filters, onExport = exportTransactions }: ExportMenuProps) {
  const disabled = transactions.length === 0;

  return (
    <fieldset className="flex items-center gap-2 border-0 p-0 m-0 min-w-0">
      <legend className="sr-only">Exportar transações</legend>
      {OPTIONS.map(({ format, label, Icon }) => (
        <button
          key={format}
          type="button"
          disabled={disabled}
          onClick={() => onExport(format, transactions, filters)}
          title={disabled ? 'Nenhuma transação para exportar' : `Exportar ${transactions.length} transação(ões) em ${label}`}
          className={`${secondaryButtonClass} text-xs px-3 py-2`}
        >
          <Icon size={14} aria-hidden="true" />
          Exportar {label}
        </button>
      ))}
    </fieldset>
  );
}
