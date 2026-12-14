import type { Transaction } from '../types/finance';
import { formatDate } from './formatters';
import { summarizeTransactions, type TransactionFilters } from './transactionFilters';

export type ExportFormat = 'csv' | 'json';

export const CSV_HEADERS = ['Data', 'Descrição', 'Categoria', 'Tipo', 'Valor (R$)'] as const;

/** BOM UTF-8: faz o Excel reconhecer acentuação corretamente. */
const UTF8_BOM = '﻿';
const FORMULA_PREFIXES = ['=', '+', '-', '@', '\t', '\r'];

/**
 * Neutraliza "CSV injection": textos começando com =, +, -, @ seriam interpretados
 * como fórmula por planilhas. Prefixar com apóstrofo força o conteúdo como texto.
 */
export function neutralizeFormula(text: string): string {
  return FORMULA_PREFIXES.some((prefix) => text.startsWith(prefix)) ? `'${text}` : text;
}

/** Escapa uma célula segundo a RFC 4180 (aspas duplicadas, quebra de linha e delimitador entre aspas). */
export function escapeCsvCell(value: string, delimiter: string): string {
  const needsQuotes = value.includes(delimiter) || value.includes('"') || /[\r\n]/.test(value);
  return needsQuotes ? `"${value.replace(/"/g, '""')}"` : value;
}

/** Valor decimal com vírgula, sem separador de milhar e com sinal (ex.: -1234,56). */
export function centsToDecimal(cents: number): string {
  const sign = cents < 0 ? '-' : '';
  const abs = Math.abs(cents);
  return `${sign}${Math.floor(abs / 100)},${String(abs % 100).padStart(2, '0')}`;
}

function signedAmount(t: Transaction): number {
  return t.type === 'INCOME' ? t.amount : -t.amount;
}

/**
 * Gera CSV compatível com Excel/LibreOffice em pt-BR: delimitador ";", vírgula decimal,
 * BOM UTF-8 e quebras de linha CRLF. Despesas saem com valor negativo para facilitar somas.
 */
export function transactionsToCSV(transactions: readonly Transaction[], delimiter = ';'): string {
  const rows = transactions.map((t) => [
    formatDate(t.createdAt),
    neutralizeFormula(t.title),
    neutralizeFormula(t.category),
    t.type === 'INCOME' ? 'Receita' : 'Despesa',
    centsToDecimal(signedAmount(t)),
  ]);

  const lines = [[...CSV_HEADERS], ...rows].map((cells) =>
    cells.map((cell) => escapeCsvCell(cell, delimiter)).join(delimiter),
  );

  return UTF8_BOM + lines.join('\r\n') + '\r\n';
}

export interface JsonExportOptions {
  filters?: TransactionFilters;
  exportedAt?: Date;
}

/** Gera JSON estruturado com metadados, totais e transações (valores em centavos e em reais). */
export function transactionsToJSON(
  transactions: readonly Transaction[],
  { filters, exportedAt = new Date() }: JsonExportOptions = {},
): string {
  const payload = {
    exportedAt: exportedAt.toISOString(),
    currency: 'BRL',
    filters: filters ?? null,
    totals: summarizeTransactions(transactions),
    transactions: transactions.map((t) => ({
      id: t.id,
      date: t.createdAt,
      description: t.title,
      category: t.category,
      type: t.type,
      amountInCents: t.amount,
      amount: t.amount / 100,
    })),
  };
  return JSON.stringify(payload, null, 2);
}

export function buildExportFilename(format: ExportFormat, date: Date = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  const stamp = `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
  return `transacoes-${stamp}.${format}`;
}

const MIME_TYPES: Record<ExportFormat, string> = {
  csv: 'text/csv;charset=utf-8',
  json: 'application/json;charset=utf-8',
};

/** Dispara o download de um arquivo gerado no navegador. */
export function downloadFile(content: string, filename: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

export function exportTransactions(
  format: ExportFormat,
  transactions: readonly Transaction[],
  filters?: TransactionFilters,
  now: Date = new Date(),
): void {
  const content = format === 'csv'
    ? transactionsToCSV(transactions)
    : transactionsToJSON(transactions, { filters, exportedAt: now });
  downloadFile(content, buildExportFilename(format, now), MIME_TYPES[format]);
}
