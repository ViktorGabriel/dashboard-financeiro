import { useState, type FormEvent } from 'react';
import { AuthLayout, AuthSwitchLink } from '../components/AuthLayout';
import { TextField } from '../components/ui/TextField';
import { useAuth } from '../hooks/useAuth';
import { getErrorMessage } from '../utils/errors';
import type { AuthPage } from './types';

interface LoginProps {
  onNavigate: (page: AuthPage) => void;
}

export function Login({ onNavigate }: LoginProps) {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(email, password);
    } catch (err: unknown) {
      setError(getErrorMessage(err, 'E-mail ou senha inválidos.'));
      setLoading(false);
    }
  }

  return (
    <AuthLayout
      title="Dashboard Financeiro"
      subtitle="Acesse sua conta"
      error={error}
      submitLabel="Entrar"
      loadingLabel="Entrando..."
      loading={loading}
      onSubmit={handleSubmit}
      footer={
        <>
          Não tem uma conta?{' '}
          <AuthSwitchLink onClick={() => onNavigate('register')}>Cadastre-se gratuitamente</AuthSwitchLink>
        </>
      }
    >
      <TextField label="E-mail" type="email" autoComplete="email" required value={email}
        onChange={(e) => setEmail(e.target.value)} placeholder="seu@email.com" />
      <TextField label="Senha" type="password" autoComplete="current-password" required value={password}
        onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" />
    </AuthLayout>
  );
}
