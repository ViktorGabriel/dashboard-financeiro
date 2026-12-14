import { useState } from 'react';
import { AuthProvider } from './contexts/AuthContext';
import { useAuth } from './hooks/useAuth';
import { Dashboard } from './pages/Dashboard';
import { Login } from './pages/Login';
import { Register } from './pages/Register';
import type { AuthPage } from './pages/types';

/**
 * Telas públicas. Fica desmontado enquanto há sessão, então após o logout
 * o usuário sempre volta para o Login (e não para a tela em que estava antes).
 */
function AuthScreens() {
  const [page, setPage] = useState<AuthPage>('login');
  return page === 'register' ? <Register onNavigate={setPage} /> : <Login onNavigate={setPage} />;
}

function AppRoutes() {
  const { isAuthenticated } = useAuth();
  return isAuthenticated ? <Dashboard /> : <AuthScreens />;
}

export default function App() {
  return (
    <AuthProvider>
      <AppRoutes />
    </AuthProvider>
  );
}
