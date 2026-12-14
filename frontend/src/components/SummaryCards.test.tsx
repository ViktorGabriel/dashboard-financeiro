import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { SummaryCards } from './SummaryCards';

const text = (el: HTMLElement) => el.textContent?.replace(/\s/g, ' ') ?? '';

describe('<SummaryCards />', () => {
  it('exibe saldo, receitas e despesas formatados em reais', () => {
    render(<SummaryCards summary={{ incomes: 950000, expenses: 262050, balance: 687950 }} />);

    expect(text(screen.getByRole('article', { name: 'Saldo Total' }))).toContain('R$ 6.879,50');
    expect(text(screen.getByRole('article', { name: 'Entradas / Receitas' }))).toContain('R$ 9.500,00');
    expect(text(screen.getByRole('article', { name: 'Saídas / Despesas' }))).toContain('-R$ 2.620,50');
    expect(screen.getByText('✓ Posição líquida positiva')).toBeInTheDocument();
  });

  it('calcula a taxa de poupança (saldo / receitas)', () => {
    render(<SummaryCards summary={{ incomes: 1000000, expenses: 750000, balance: 250000 }} />);
    const hero = screen.getByRole('article', { name: 'Saldo Total' });
    expect(within(hero).getByText('25,0%')).toBeInTheDocument();
  });

  it('sinaliza saldo negativo e omite taxa sem receitas', () => {
    render(<SummaryCards summary={{ incomes: 0, expenses: 5000, balance: -5000 }} />);
    expect(screen.getByText('⚠ Posição líquida negativa')).toBeInTheDocument();
    expect(within(screen.getByRole('article', { name: 'Saldo Total' })).getByText('—')).toBeInTheDocument();
  });
});
