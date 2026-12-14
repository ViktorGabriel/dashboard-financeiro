import { afterEach, describe, expect, it, vi } from 'vitest';
import { makeTransaction, sampleTransactions } from '../test/utils';
import {
  buildExportFilename,
  centsToDecimal,
  CSV_HEADERS,
  downloadFile,
  escapeCsvCell,
  exportTransactions,
  neutralizeFormula,
  transactionsToCSV,
  transactionsToJSON,
} from './exportData';
import { EMPTY_FILTERS } from './transactionFilters';

describe('helpers de CSV', () => {
  it.each([
    ['simples', 'simples'],
    ['com;ponto e vírgula', '"com;ponto e vírgula"'],
    ['com "aspas"', '"com ""aspas"""'],
    ['linha\nnova', '"linha\nnova"'],
  ])('escapeCsvCell(%j)', (value, expected) => {
    expect(escapeCsvCell(value, ';')).toBe(expected);
  });

  it.each([
    ['=SOMA(A1:A2)', "'=SOMA(A1:A2)"],
    ['+5511999', "'+5511999"],
    ['-1', "'-1"],
    ['@cmd', "'@cmd"],
    ['Mercado', 'Mercado'],
  ])('neutralizeFormula(%j) previne CSV injection', (value, expected) => {
    expect(neutralizeFormula(value)).toBe(expected);
  });

  it.each([
    [0, '0,00'],
    [7, '0,07'],
    [123456, '1234,56'],
    [-250000, '-2500,00'],
  ])('centsToDecimal(%i) → %s', (cents, expected) => {
    expect(centsToDecimal(cents)).toBe(expected);
  });
});

describe('transactionsToCSV', () => {
  it('gera BOM, cabeçalho, linhas com CRLF e despesas negativas', () => {
    const csv = transactionsToCSV(sampleTransactions.slice(0, 2));

    expect(csv.startsWith('﻿')).toBe(true);
    const lines = csv.slice(1).split('\r\n');
    expect(lines).toEqual([
      CSV_HEADERS.join(';'),
      '05/08/2026;Salário;Salário;Receita;8000,00',
      '06/08/2026;Aluguel;Moradia;Despesa;-2500,00',
      '',
    ]);
  });

  it('escapa e neutraliza campos de texto perigosos', () => {
    const csv = transactionsToCSV([
      makeTransaction({ title: '=HYPERLINK("http://x")', category: 'A;B', amount: 1, createdAt: '2026-01-02T12:00:00.000Z' }),
    ]);
    expect(csv).toContain(`"'=HYPERLINK(""http://x"")";"A;B";Despesa;-0,01`);
  });

  it('gera apenas o cabeçalho para lista vazia', () => {
    expect(transactionsToCSV([])).toBe(`﻿${CSV_HEADERS.join(';')}\r\n`);
  });

  it('aceita outro delimitador', () => {
    expect(transactionsToCSV([], ',')).toContain('Data,Descrição,Categoria,Tipo,Valor (R$)');
  });
});

describe('transactionsToJSON', () => {
  it('gera metadados, totais e transações com valores em centavos e reais', () => {
    const exportedAt = new Date('2026-12-14T10:00:00.000Z');
    const filters = { ...EMPTY_FILTERS, type: 'EXPENSE' as const };
    const parsed = JSON.parse(transactionsToJSON(sampleTransactions.slice(1, 3), { filters, exportedAt }));

    expect(parsed).toEqual({
      exportedAt: '2026-12-14T10:00:00.000Z',
      currency: 'BRL',
      filters,
      totals: { count: 2, incomes: 0, expenses: 262050, balance: -262050 },
      transactions: [
        { id: 't2', date: '2026-08-06T12:00:00.000Z', description: 'Aluguel', category: 'Moradia', type: 'EXPENSE', amountInCents: 250000, amount: 2500 },
        { id: 't3', date: '2026-07-20T12:00:00.000Z', description: 'Restaurante Árabe', category: 'Alimentação', type: 'EXPENSE', amountInCents: 12050, amount: 120.5 },
      ],
    });
  });

  it('usa filters = null quando não informado', () => {
    expect(JSON.parse(transactionsToJSON([])).filters).toBeNull();
  });
});

describe('download', () => {
  afterEach(() => vi.restoreAllMocks());

  it('buildExportFilename usa a data local', () => {
    expect(buildExportFilename('csv', new Date(2026, 0, 5))).toBe('transacoes-2026-01-05.csv');
    expect(buildExportFilename('json', new Date(2026, 11, 14))).toBe('transacoes-2026-12-14.json');
  });

  it('downloadFile cria um link temporário, clica e libera a URL', async () => {
    const createObjectURL = vi.fn<(blob: Blob) => string>(() => 'blob:fake');
    const revokeObjectURL = vi.fn<(url: string) => void>();
    vi.stubGlobal('URL', Object.assign(URL, { createObjectURL, revokeObjectURL }));
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});

    downloadFile('conteúdo', 'arquivo.csv', 'text/csv');

    expect(createObjectURL).toHaveBeenCalledOnce();
    const blob = createObjectURL.mock.calls[0][0];
    expect(blob.type).toBe('text/csv');
    expect(await blob.text()).toBe('conteúdo');
    expect(click).toHaveBeenCalledOnce();
    expect(revokeObjectURL).toHaveBeenCalledWith('blob:fake');
    expect(document.querySelector('a[download]')).toBeNull();
  });

  it('exportTransactions gera o arquivo no formato pedido', async () => {
    const createObjectURL = vi.fn<(blob: Blob) => string>(() => 'blob:x');
    vi.stubGlobal('URL', Object.assign(URL, { createObjectURL, revokeObjectURL: vi.fn<(url: string) => void>() }));
    let downloadedName = '';
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (this: HTMLAnchorElement) {
      downloadedName = this.download;
    });

    exportTransactions('json', sampleTransactions, EMPTY_FILTERS, new Date(2026, 11, 14));

    expect(downloadedName).toBe('transacoes-2026-12-14.json');
    const blob = createObjectURL.mock.calls[0][0];
    expect(blob.type).toBe('application/json;charset=utf-8');
    expect(JSON.parse(await blob.text()).totals.count).toBe(4);
  });
});
