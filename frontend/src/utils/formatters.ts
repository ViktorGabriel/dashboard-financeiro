const currencyFormatter = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

const MONTH_ABBREVIATIONS = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];

/** Formata centavos como moeda brasileira (ex.: 123456 → "R$ 1.234,56"). */
export function formatCurrency(cents: number): string {
  return currencyFormatter.format(cents / 100);
}

/** Formata uma data ISO no padrão dd/mm/aaaa (fuso local). */
export function formatDate(isoDate: string): string {
  return new Date(isoDate).toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
}

/** Converte um período "AAAA-MM" em rótulo curto (ex.: "2026-08" → "ago/26"). */
export function formatPeriod(period: string): string {
  const match = /^(\d{4})-(\d{2})$/.exec(period);
  if (!match) return period;
  const month = Number(match[2]);
  if (month < 1 || month > 12) return period;
  return `${MONTH_ABBREVIATIONS[month - 1]}/${match[1].slice(2)}`;
}

/** Rótulo "mês/ano" para uma data (ex.: "mar/2028"). */
export function formatMonthYear(date: Date): string {
  return `${MONTH_ABBREVIATIONS[date.getMonth()]}/${date.getFullYear()}`;
}

/** Duração legível em meses (ex.: 14 → "1 ano e 2 meses"). */
export function formatDuration(totalMonths: number): string {
  const years = Math.floor(totalMonths / 12);
  const months = totalMonths % 12;
  const parts: string[] = [];
  if (years > 0) parts.push(`${years} ${years === 1 ? 'ano' : 'anos'}`);
  if (months > 0 || years === 0) parts.push(`${months} ${months === 1 ? 'mês' : 'meses'}`);
  return parts.join(' e ');
}

/** Chave de data local AAAA-MM-DD (mesma referência de fuso usada na exibição). */
export function toLocalDateKey(isoDate: string): string {
  const date = new Date(isoDate);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** Eixo Y compacto em reais (ex.: 150000 centavos → "R$1,5 mil"). */
export function formatAxisTick(cents: number): string {
  const reais = cents / 100;
  if (Math.abs(reais) >= 1000) {
    return `R$${(reais / 1000).toLocaleString('pt-BR', { maximumFractionDigits: 1 })} mil`;
  }
  return `R$${reais.toLocaleString('pt-BR', { maximumFractionDigits: 0 })}`;
}
