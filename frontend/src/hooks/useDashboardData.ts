import { useCallback, useEffect, useRef, useState } from 'react';
import { fetchDashboardData } from '../services/financeService';
import type { DashboardData } from '../types/finance';
import { getErrorMessage } from '../utils/errors';

export type DashboardStatus = 'loading' | 'refreshing' | 'success' | 'error';

interface DashboardState {
  status: DashboardStatus;
  data: DashboardData | null;
  error: string | null;
}

export interface UseDashboardDataResult extends DashboardState {
  reload: () => void;
}

/**
 * Carrega os dados do dashboard e expõe `reload`. Apenas a requisição mais recente
 * atualiza o estado (respostas obsoletas ou após desmontagem são descartadas).
 * Em recargas, mantém os dados anteriores visíveis (`refreshing`).
 */
export function useDashboardData(
  loader: () => Promise<DashboardData> = fetchDashboardData,
): UseDashboardDataResult {
  const [state, setState] = useState<DashboardState>({ status: 'loading', data: null, error: null });
  const latestRequest = useRef(0);

  const load = useCallback(() => {
    const requestId = ++latestRequest.current;
    loader()
      .then((data) => {
        if (requestId === latestRequest.current) setState({ status: 'success', data, error: null });
      })
      .catch((error: unknown) => {
        if (requestId !== latestRequest.current) return;
        setState((prev) => ({
          status: 'error',
          data: prev.data,
          error: getErrorMessage(error, 'Não foi possível carregar os dados do dashboard.'),
        }));
      });
  }, [loader]);

  useEffect(() => {
    load();
    const requests = latestRequest;
    return () => {
      // Invalida a requisição em andamento ao desmontar.
      requests.current += 1;
    };
  }, [load]);

  const reload = useCallback(() => {
    setState((prev) => ({ ...prev, status: prev.data ? 'refreshing' : 'loading', error: null }));
    load();
  }, [load]);

  return { ...state, reload };
}
