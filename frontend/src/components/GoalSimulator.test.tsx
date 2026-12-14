import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { mockElementSize, renderWithTheme } from '../test/utils';
import { GoalSimulator } from './GoalSimulator';

const NOW = new Date(2026, 11, 14); // 14/12/2026
const text = (el: HTMLElement) => el.textContent?.replace(/\s/g, ' ') ?? '';

function setup(props: Partial<{ currentBalance: number; suggestedMonthlyContribution: number }> = {}) {
  const user = userEvent.setup();
  renderWithTheme(
    <GoalSimulator currentBalance={props.currentBalance ?? 0} suggestedMonthlyContribution={props.suggestedMonthlyContribution ?? 0} now={NOW} />,
  );
  return { user };
}

async function fill(user: ReturnType<typeof userEvent.setup>, label: string, value: string) {
  const input = screen.getByLabelText(label);
  await user.clear(input);
  if (value) await user.type(input, value);
}

describe('<GoalSimulator />', () => {
  beforeEach(() => {
    mockElementSize();
  });
  afterEach(() => vi.restoreAllMocks());

  it('pede o valor da meta antes de simular', () => {
    setup();
    expect(screen.getByText('Defina o valor da meta para ver a projeção')).toBeInTheDocument();
  });

  it('pré-preenche com o saldo atual e a economia média do usuário', () => {
    setup({ currentBalance: 687950, suggestedMonthlyContribution: 343975 });
    expect(screen.getByLabelText('Valor já guardado')).toHaveValue('6879,50');
    expect(screen.getByLabelText('Aporte mensal')).toHaveValue('3439,75');
    expect(text(screen.getByText(/Seu saldo atual/))).toBe('Seu saldo atual: R$ 6.879,50');
  });

  it('não pré-preenche saldo negativo', () => {
    setup({ currentBalance: -1000 });
    expect(screen.getByLabelText('Valor já guardado')).toHaveValue('');
  });

  it('calcula prazo, data prevista, totais e progresso', async () => {
    const { user } = setup();
    await fill(user, 'Valor da meta', '12.000,00');
    await fill(user, 'Valor já guardado', '3.000');
    await fill(user, 'Aporte mensal', '1.000');

    expect(text(screen.getByTestId('goal-headline'))).toBe('Você atinge a meta em 9 meses — previsão para set/2027.');
    expect(screen.getByRole('progressbar', { name: 'Progresso da meta' })).toHaveValue(25);
    expect(text(screen.getByText('Total aportado').closest('div') as HTMLElement)).toContain('R$ 12.000,00');
    expect(text(screen.getByText('Rendimentos').closest('div') as HTMLElement)).toContain('R$ 0,00');
    expect(screen.getByRole('figure', { name: /Projeção/ })).toBeInTheDocument();
  });

  it('considera a rentabilidade anual (juros compostos)', async () => {
    const { user } = setup();
    await fill(user, 'Valor da meta', '100.000');
    await fill(user, 'Aporte mensal', '1.000');

    expect(text(screen.getByTestId('goal-headline'))).toContain('8 anos e 4 meses');

    await fill(user, 'Rentab. anual (%)', '10');
    const headline = text(screen.getByTestId('goal-headline'));
    expect(headline).not.toContain('8 anos e 4 meses');
    expect(headline).toMatch(/Você atinge a meta em 6 anos/);
  });

  it('calcula o aporte necessário para um prazo desejado', async () => {
    const { user } = setup();
    await fill(user, 'Valor da meta', '12.000');
    await fill(user, 'Aporte mensal', '500');
    await fill(user, 'Prazo (meses)', '12');

    expect(text(screen.getByTestId('goal-required'))).toBe(
      'Para atingir a meta em 1 ano, aporte R$ 1.000,00 por mês (R$ 500,00 a mais que o atual).',
    );
  });

  it('informa quando o aporte atual já é suficiente para o prazo', async () => {
    const { user } = setup();
    await fill(user, 'Valor da meta', '1.200');
    await fill(user, 'Aporte mensal', '200');
    await fill(user, 'Prazo (meses)', '12');
    expect(text(screen.getByTestId('goal-required'))).toContain('seu aporte atual já é suficiente');
  });

  it('reconhece meta já atingida', async () => {
    const { user } = setup({ currentBalance: 500000 });
    await fill(user, 'Valor da meta', '1.000');
    expect(text(screen.getByTestId('goal-headline'))).toBe('🎉 Meta já atingida! Você já tem R$ 5.000,00 guardado.');
    expect(screen.getByRole('progressbar')).toHaveValue(100);
  });

  it('avisa quando a meta é inalcançável', async () => {
    const { user } = setup();
    await fill(user, 'Valor da meta', '1.000');
    expect(text(screen.getByTestId('goal-headline'))).toContain('não é atingida em 50 anos');
  });

  it.each([
    ['Valor da meta', 'abc', 'Valor da meta inválido'],
    ['Aporte mensal', '1,999', 'Aporte mensal inválido.'],
    ['Rentab. anual (%)', '150', 'A rentabilidade anual deve estar entre 0% e 100%.'],
    ['Prazo (meses)', '2,5', 'O prazo deve ser um número inteiro de 1 a 600 meses.'],
  ])('valida o campo "%s"', async (label, value, message) => {
    const { user } = setup();
    if (label !== 'Valor da meta') await fill(user, 'Valor da meta', '1.000');
    await fill(user, label, value);
    expect(screen.getByRole('alert')).toHaveTextContent(message);
  });
});

describe('<GoalSimulator /> — sugestões dinâmicas', () => {
  beforeEach(() => {
    mockElementSize();
  });
  afterEach(() => vi.restoreAllMocks());

  it('atualiza os campos sugeridos quando os dados mudam, até o usuário editá-los (regressão)', async () => {
    const user = userEvent.setup();
    const { rerender } = renderWithTheme(<GoalSimulator currentBalance={0} suggestedMonthlyContribution={0} now={NOW} />);
    expect(screen.getByLabelText('Valor já guardado')).toHaveValue('');

    rerender(<GoalSimulator currentBalance={651924} suggestedMonthlyContribution={100000} now={NOW} />);
    expect(screen.getByLabelText('Valor já guardado')).toHaveValue('6519,24');
    expect(screen.getByLabelText('Aporte mensal')).toHaveValue('1000,00');

    await fill(user, 'Aporte mensal', '250');
    rerender(<GoalSimulator currentBalance={700000} suggestedMonthlyContribution={999900} now={NOW} />);
    expect(screen.getByLabelText('Valor já guardado')).toHaveValue('7000,00');
    expect(screen.getByLabelText('Aporte mensal')).toHaveValue('250');
  });

  it('não desenha o gráfico de projeção quando a meta é inalcançável', async () => {
    const user = userEvent.setup();
    renderWithTheme(<GoalSimulator currentBalance={0} suggestedMonthlyContribution={0} now={NOW} />);
    await fill(user, 'Valor da meta', '1.000');
    expect(screen.queryByRole('figure', { name: /Projeção/ })).not.toBeInTheDocument();
  });
});
