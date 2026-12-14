import { act, renderHook, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { makeDashboardData } from '../test/utils';
import type { DashboardData } from '../types/finance';
import { useDashboardData } from './useDashboardData';

function deferred<T>() {
  let resolve!: (value: T) => void;
  let reject!: (reason: unknown) => void;
  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

describe('useDashboardData', () => {
  it('começa carregando e expõe os dados ao concluir', async () => {
    const data = makeDashboardData();
    const { result } = renderHook(() => useDashboardData(() => Promise.resolve(data)));

    expect(result.current.status).toBe('loading');
    await waitFor(() => expect(result.current.status).toBe('success'));
    expect(result.current.data).toBe(data);
    expect(result.current.error).toBeNull();
  });

  it('expõe mensagem de erro amigável', async () => {
    const { result } = renderHook(() => useDashboardData(() => Promise.reject(new Error('boom'))));
    await waitFor(() => expect(result.current.status).toBe('error'));
    expect(result.current.error).toBe('Não foi possível carregar os dados do dashboard.');
    expect(result.current.data).toBeNull();
  });

  it('reload mantém os dados anteriores visíveis enquanto recarrega', async () => {
    const first = makeDashboardData();
    const second = makeDashboardData({ transactions: [] });
    const pending = deferred<DashboardData>();
    const loader = vi.fn<() => Promise<DashboardData>>()
      .mockResolvedValueOnce(first)
      .mockReturnValueOnce(pending.promise);

    const { result } = renderHook(() => useDashboardData(loader));
    await waitFor(() => expect(result.current.status).toBe('success'));

    act(() => result.current.reload());
    expect(result.current.status).toBe('refreshing');
    expect(result.current.data).toBe(first);

    await act(async () => pending.resolve(second));
    expect(result.current.status).toBe('success');
    expect(result.current.data).toBe(second);
  });

  it('mantém os dados anteriores quando a recarga falha', async () => {
    const data = makeDashboardData();
    const loader = vi.fn<() => Promise<DashboardData>>()
      .mockResolvedValueOnce(data)
      .mockRejectedValueOnce(new Error('offline'));

    const { result } = renderHook(() => useDashboardData(loader));
    await waitFor(() => expect(result.current.status).toBe('success'));

    act(() => result.current.reload());
    await waitFor(() => expect(result.current.status).toBe('error'));
    expect(result.current.data).toBe(data);
  });

  it('descarta respostas obsoletas (apenas a última requisição vence)', async () => {
    const slow = deferred<DashboardData>();
    const fast = makeDashboardData({ transactions: [] });
    const loader = vi.fn<() => Promise<DashboardData>>()
      .mockReturnValueOnce(slow.promise)
      .mockResolvedValueOnce(fast);

    const { result } = renderHook(() => useDashboardData(loader));
    act(() => result.current.reload());
    await waitFor(() => expect(result.current.data).toBe(fast));

    await act(async () => slow.resolve(makeDashboardData()));
    expect(result.current.data).toBe(fast);
  });

  it('ignora a resposta após desmontar', async () => {
    const pending = deferred<DashboardData>();
    const { result, unmount } = renderHook(() => useDashboardData(() => pending.promise));
    unmount();
    await act(async () => pending.resolve(makeDashboardData()));
    expect(result.current.status).toBe('loading');
  });
});
