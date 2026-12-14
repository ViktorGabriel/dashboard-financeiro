import { screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { mockElementSize, renderWithTheme, sampleCashFlow, sampleCategories } from '../test/utils';
import { CashFlowChart } from './CashFlowChart';
import { CategoryPieChart } from './CategoryPieChart';

beforeEach(() => {
  mockElementSize();
});

afterEach(() => vi.restoreAllMocks());

describe('<CashFlowChart />', () => {
  it('mostra estado vazio sem dados', () => {
    renderWithTheme(<CashFlowChart data={[]} />);
    expect(screen.getByRole('heading', { name: 'Fluxo de Caixa Mensal' })).toBeInTheDocument();
    expect(screen.getByText('Nenhum dado disponível ainda.')).toBeInTheDocument();
    expect(screen.queryByRole('figure')).not.toBeInTheDocument();
  });

  it('renderiza o gráfico com descrição acessível dos valores', () => {
    renderWithTheme(<CashFlowChart data={sampleCashFlow} />);
    const figure = screen.getByRole('figure');
    expect(figure).toHaveAccessibleName(/jul\/26: receitas R\$\s1\.500,00, despesas R\$\s120,50/);
    expect(figure).toHaveAccessibleName(/ago\/26: receitas R\$\s8\.000,00, despesas R\$\s2\.500,00/);
    expect(figure.querySelector('svg')).not.toBeNull();
    expect(screen.getByText('Receitas')).toBeInTheDocument();
    expect(screen.getByText('Despesas')).toBeInTheDocument();
  });

  it.each([
    ['light', '#e2e8f0', '#334155'],
    ['dark', '#334155', '#e2e8f0'],
  ])('adapta as cores dos eixos ao tema %s', (theme, expected, unexpected) => {
    localStorage.setItem('theme', theme);
    renderWithTheme(<CashFlowChart data={sampleCashFlow} />);
    const svg = screen.getByRole('figure').innerHTML;
    expect(svg).toContain(`stroke="${expected}"`);
    expect(svg).not.toContain(`stroke="${unexpected}"`);
  });
});

describe('<CategoryPieChart />', () => {
  it('mostra estado vazio sem despesas', () => {
    renderWithTheme(<CategoryPieChart data={[]} />);
    expect(screen.getByText('Nenhuma despesa registrada ainda.')).toBeInTheDocument();
  });

  it('renderiza legenda com percentuais e descrição acessível', () => {
    renderWithTheme(<CategoryPieChart data={sampleCategories} />);
    expect(screen.getByRole('figure')).toHaveAccessibleName('Gráfico de despesas por categoria. Moradia: 95,4%; Alimentação: 4,6%');
    expect(screen.getByText('(95,4%)')).toBeInTheDocument();
    expect(screen.getByText('(4,6%)')).toBeInTheDocument();
  });
});
