import { afterEach, describe, expect, it, vi } from 'vitest';
import { api } from './api';
import { createTransaction, fetchDashboardData } from './financeService';

describe('financeService', () => {
  afterEach(() => vi.restoreAllMocks());

  it('fetchDashboardData busca os quatro recursos em paralelo', async () => {
    const responses: Record<string, unknown> = {
      '/summary': { incomes: 1, expenses: 0, balance: 1 },
      '/dashboard/cash-flow': [],
      '/dashboard/categories': [],
      '/transactions': [],
    };
    const get = vi.spyOn(api, 'get').mockImplementation((url: string) => Promise.resolve({ data: responses[url] }));

    const data = await fetchDashboardData();

    expect(get).toHaveBeenCalledTimes(4);
    expect(data).toEqual({ summary: responses['/summary'], cashFlow: [], categories: [], transactions: [] });
  });

  it('createTransaction envia o corpo para POST /transactions', async () => {
    const input = { description: 'Pix', amount: 1000, type: 'INCOME' as const, category: 'Extra' };
    const post = vi.spyOn(api, 'post').mockResolvedValue({ data: { id: '1' } });

    await expect(createTransaction(input)).resolves.toEqual({ id: '1' });
    expect(post).toHaveBeenCalledWith('/transactions', input);
  });
});
