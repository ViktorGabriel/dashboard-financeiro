import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AxiosError, AxiosHeaders } from 'axios';
import { describe, expect, it, vi } from 'vitest';
import type { NewTransactionInput } from '../types/finance';
import { NewTransactionModal } from './NewTransactionModal';

function setup(onSubmit = vi.fn<(input: NewTransactionInput) => Promise<void>>().mockResolvedValue(undefined)) {
  const onClose = vi.fn<() => void>();
  const user = userEvent.setup();
  render(<NewTransactionModal onClose={onClose} onSubmit={onSubmit} categories={['Moradia', 'Lazer']} />);
  return { user, onClose, onSubmit };
}

describe('<NewTransactionModal />', () => {
  it('é um diálogo acessível com foco inicial na descrição', () => {
    setup();
    expect(screen.getByRole('dialog', { name: 'Nova Transação' })).toBeInTheDocument();
    expect(screen.getByLabelText('Descrição')).toHaveFocus();
    expect(screen.getByRole('button', { name: '- Despesa (Saída)' })).toHaveAttribute('aria-pressed', 'true');
  });

  it('envia valores em centavos aceitando o formato brasileiro (regressão "1.234,56")', async () => {
    const { user, onSubmit, onClose } = setup();

    await user.click(screen.getByRole('button', { name: '+ Receita (Entrada)' }));
    await user.type(screen.getByLabelText('Descrição'), '  Salário  ');
    await user.type(screen.getByLabelText('Valor (R$)'), '1.234,56');
    await user.type(screen.getByLabelText('Categoria'), 'Renda');
    await user.click(screen.getByRole('button', { name: 'Salvar Transação' }));

    expect(onSubmit).toHaveBeenCalledWith({ description: 'Salário', amount: 123456, type: 'INCOME', category: 'Renda' });
    expect(onClose).toHaveBeenCalledOnce();
  });

  it('usa a categoria "Geral" quando não informada', async () => {
    const { user, onSubmit } = setup();
    await user.type(screen.getByLabelText('Descrição'), 'Café');
    await user.type(screen.getByLabelText('Valor (R$)'), '7,50');
    await user.click(screen.getByRole('button', { name: 'Salvar Transação' }));
    expect(onSubmit).toHaveBeenCalledWith(expect.objectContaining({ amount: 750, type: 'EXPENSE', category: 'Geral' }));
  });

  it.each([
    ['', '10', 'Informe uma descrição.'],
    ['Café', 'abc', 'Informe um valor válido maior que zero'],
    ['Café', '0', 'Informe um valor válido maior que zero'],
    ['Café', '10,999', 'Informe um valor válido maior que zero'],
  ])('valida descrição=%j valor=%j', async (description, amount, message) => {
    const { user, onSubmit } = setup();
    if (description) await user.type(screen.getByLabelText('Descrição'), description);
    await user.type(screen.getByLabelText('Valor (R$)'), amount);
    await user.click(screen.getByRole('button', { name: 'Salvar Transação' }));

    expect(screen.getByRole('alert')).toHaveTextContent(message);
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('exibe o erro da API e mantém o modal aberto', async () => {
    const config = { headers: new AxiosHeaders() };
    const apiError = new AxiosError('fail', '400', config, null, {
      status: 400, statusText: '', headers: {}, config, data: { message: 'Valor excede o limite permitido.' },
    });
    const { user, onClose } = setup(vi.fn<(input: NewTransactionInput) => Promise<void>>().mockRejectedValue(apiError));

    await user.type(screen.getByLabelText('Descrição'), 'Carro');
    await user.type(screen.getByLabelText('Valor (R$)'), '999');
    await user.click(screen.getByRole('button', { name: 'Salvar Transação' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Valor excede o limite permitido.');
    expect(onClose).not.toHaveBeenCalled();
    expect(screen.getByRole('button', { name: 'Salvar Transação' })).toBeEnabled();
  });

  it('desabilita o envio enquanto salva', async () => {
    let resolve!: () => void;
    const { user } = setup(vi.fn<(input: NewTransactionInput) => Promise<void>>(() => new Promise<void>((r) => { resolve = r; })));

    await user.type(screen.getByLabelText('Descrição'), 'Café');
    await user.type(screen.getByLabelText('Valor (R$)'), '5');
    await user.click(screen.getByRole('button', { name: 'Salvar Transação' }));

    expect(screen.getByRole('button', { name: 'Salvando...' })).toBeDisabled();
    resolve();
  });

  it('fecha com Esc, com o botão X e com Cancelar', async () => {
    const { user, onClose } = setup();
    await user.keyboard('{Escape}');
    await user.click(screen.getByRole('button', { name: 'Fechar' }));
    await user.click(screen.getByRole('button', { name: 'Cancelar' }));
    expect(onClose).toHaveBeenCalledTimes(3);
  });

  it('sugere categorias existentes', () => {
    setup();
    const options = Array.from(document.querySelectorAll('datalist option')).map((o) => o.getAttribute('value'));
    expect(options).toEqual(['Moradia', 'Lazer']);
  });
});
