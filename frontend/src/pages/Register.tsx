import { useState, type FormEvent } from 'react';
import { AuthLayout, AuthSwitchLink } from '../components/AuthLayout';
import { TextField } from '../components/ui/TextField';
import { useAuth } from '../hooks/useAuth';
import { getErrorMessage } from '../utils/errors';
import type { AuthPage } from './types';

interface RegisterProps {
  onNavigate: (page: AuthPage) => void;
}

const MIN_PASSWORD_LENGTH = 6;

export function Register({ onNavigate }: RegisterProps) {
  const { register } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    if (password.length < MIN_PASSWORD_LENGTH) {
      setError(`A senha deve ter pelo menos ${MIN_PASSWORD_LENGTH} caracteres.`);
      return;
    }
    setLoading(true);
    try {
      await register(name, email, password);
    } catch (err: unknown) {
      setError(getErrorMessage(err, 'Erro ao criar conta.'));
      setLoading(false);
    }
  }

  return (
    <AuthLayout
      title="Criar Nova Conta"
      subtitle="Comece a gerenciar suas finanças"
      error={error}
      submitLabel="Criar Conta"
      loadingLabel="Cadastrando..."
      loading={loading}
      onSubmit={handleSubmit}
      footer={
        <>
          Já possui uma conta?{' '}
          <AuthSwitchLink onClick={() => onNavigate('login')}>Fazer login</AuthSwitchLink>
        </>
      }
    >
      <TextField label="Nome Completo" autoComplete="name" required value={name}
        onChange={(e) => setName(e.target.value)} placeholder="Seu nome completo" />
      <TextField label="E-mail" type="email" autoComplete="email" required value={email}
        onChange={(e) => setEmail(e.target.value)} placeholder="seu@email.com" />
      <TextField label="Senha" type="password" autoComplete="new-password" required value={password}
        onChange={(e) => setPassword(e.target.value)} placeholder="••••••••"
        hint={`Mínimo de ${MIN_PASSWORD_LENGTH} caracteres.`} />
    </AuthLayout>
  );
}
