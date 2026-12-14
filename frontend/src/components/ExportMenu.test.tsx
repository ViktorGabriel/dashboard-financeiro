import { render, screen } from '@testing-library/react';
import type { ComponentProps } from 'react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { sampleTransactions } from '../test/utils';
import { EMPTY_FILTERS } from '../utils/transactionFilters';
import { ExportMenu } from './ExportMenu';

describe('<ExportMenu />', () => {
  it('dispara a exportação no formato escolhido', async () => {
    const user = userEvent.setup();
    const onExport = vi.fn<NonNullable<ComponentProps<typeof ExportMenu>['onExport']>>();
    render(<ExportMenu transactions={sampleTransactions} filters={EMPTY_FILTERS} onExport={onExport} />);

    expect(screen.getByRole('group', { name: 'Exportar transações' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /CSV/ }));
    await user.click(screen.getByRole('button', { name: /JSON/ }));

    expect(onExport).toHaveBeenNthCalledWith(1, 'csv', sampleTransactions, EMPTY_FILTERS);
    expect(onExport).toHaveBeenNthCalledWith(2, 'json', sampleTransactions, EMPTY_FILTERS);
  });

  it('desabilita os botões sem transações', async () => {
    const user = userEvent.setup();
    const onExport = vi.fn<NonNullable<ComponentProps<typeof ExportMenu>['onExport']>>();
    render(<ExportMenu transactions={[]} onExport={onExport} />);

    const csv = screen.getByRole('button', { name: /CSV/ });
    expect(csv).toBeDisabled();
    expect(csv).toHaveAttribute('title', 'Nenhuma transação para exportar');
    await user.click(csv);
    expect(onExport).not.toHaveBeenCalled();
  });
});
