import { useId, type InputHTMLAttributes, type ReactNode } from 'react';
import { inputClass, labelClass } from './styles';

interface TextFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'id' | 'className'> {
  label: string;
  /** Texto de ajuda exibido abaixo do campo e associado via aria-describedby. */
  hint?: ReactNode;
  /** Prefixo visual (ex.: "R$"). */
  prefix?: string;
}

/** Campo de texto com label associado (acessível e consultável por getByLabelText). */
export function TextField({ label, hint, prefix, ...inputProps }: TextFieldProps) {
  const id = useId();
  const hintId = hint ? `${id}-hint` : undefined;

  return (
    <div>
      <label htmlFor={id} className={labelClass}>{label}</label>
      <div className="relative">
        {prefix && (
          <span aria-hidden="true" className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-semibold text-slate-400 dark:text-slate-500">
            {prefix}
          </span>
        )}
        <input
          id={id}
          aria-describedby={hintId}
          className={`${inputClass} ${prefix ? 'pl-10 font-semibold tabular-nums' : ''}`}
          {...inputProps}
        />
      </div>
      {hint && <p id={hintId} className="mt-1 text-[11px] text-slate-400 dark:text-slate-500">{hint}</p>}
    </div>
  );
}
