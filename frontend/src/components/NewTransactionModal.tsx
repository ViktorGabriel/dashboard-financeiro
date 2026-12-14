import { X } from 'lucide-react';
import { useEffect, useId, useState, type FormEvent } from 'react';
import type { NewTransactionInput, TransactionType } from '../types/finance';
import { parseCurrencyToCents } from '../utils/currency';
import { getErrorMessage } from '../utils/errors';
import { Alert } from './ui/Alert';
import { TextField } from './ui/TextField';
import { labelClass, primaryButtonClass, secondaryButtonClass } from './ui/styles';

interface NewTransactionModalProps {
  onClose: () => void;
  /** Persiste a transação; rejeitar a promise exibe o erro no modal. */
  onSubmit: (input: NewTransactionInput) => Promise<void>;
  /** Categorias existentes, sugeridas no campo de categoria. */
  categories?: string[];
}

const TYPE_OPTIONS: { value: TransactionType; label: string; activeClass: string }[] = [
  { value: 'INCOME', label: '+ Receita (Entrada)', activeClass: 'text-emerald-600 dark:text-emerald-400' },
  { value: 'EXPENSE', label: '- Despesa (Saída)', activeClass: 'text-rose-600 dark:text-rose-400' },
];

export function NewTransactionModal({ onClose, onSubmit, categories = [] }: NewTransactionModalProps) {
  const titleId = useId();
  const datalistId = useId();
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [type, setType] = useState<TransactionType>('EXPENSE');
  const [category, setCategory] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape' && !loading) onClose();
    }
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [onClose, loading]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');

    if (!description.trim()) {
      setError('Informe uma descrição.');
      return;
    }

    const amountInCents = parseCurrencyToCents(amount);
    if (amountInCents === null || amountInCents <= 0) {
      setError('Informe um valor válido maior que zero (ex.: 1.234,56).');
      return;
    }

    setLoading(true);
    try {
      await onSubmit({
        description: description.trim(),
        amount: amountInCents,
        type,
        category: category.trim() || 'Geral',
      });
      onClose();
    } catch (err: unknown) {
      setError(getErrorMessage(err, 'Erro ao salvar transação.'));
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <dialog
        open
        aria-modal="true"
        aria-labelledby={titleId}
        className="static m-0 p-0 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 rounded-2xl sm:rounded-3xl shadow-2xl border border-slate-100 dark:border-slate-800 w-full max-w-md overflow-hidden transition-colors"
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-800">
          <div>
            <h2 id={titleId} className="text-base font-bold text-slate-900 dark:text-white">Nova Transação</h2>
            <p className="text-xs text-slate-400 dark:text-slate-500">Preencha os dados da movimentação</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar"
            className="text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 p-1.5 rounded-xl transition-colors cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4" noValidate>
          {error && <Alert>{error}</Alert>}

          <fieldset>
            <legend className={labelClass}>Tipo de Movimentação</legend>
            <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl">
              {TYPE_OPTIONS.map((option) => {
                const active = type === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setType(option.value)}
                    className={`py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                      active
                        ? `bg-white dark:bg-slate-900 shadow-sm ${option.activeClass}`
                        : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
                    }`}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>
          </fieldset>

          <TextField
            label="Descrição"
            required
            autoFocus
            maxLength={120}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Ex: Salário mensal, Supermercado..."
          />

          <TextField
            label="Valor (R$)"
            prefix="R$"
            required
            inputMode="decimal"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="0,00"
          />

          <TextField
            label="Categoria"
            list={datalistId}
            maxLength={40}
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            placeholder="Ex: Alimentação, Transporte, Lazer... (Padrão: Geral)"
          />
          <datalist id={datalistId}>
            {categories.map((c) => <option key={c} value={c}>{c}</option>)}
          </datalist>

          <div className="flex gap-3 pt-3">
            <button type="button" onClick={onClose} className={`${secondaryButtonClass} flex-1 py-2.5 text-xs`}>
              Cancelar
            </button>
            <button type="submit" disabled={loading} className={`${primaryButtonClass} flex-1 py-2.5 text-xs`}>
              {loading ? 'Salvando...' : 'Salvar Transação'}
            </button>
          </div>
        </form>
      </dialog>
    </div>
  );
}
