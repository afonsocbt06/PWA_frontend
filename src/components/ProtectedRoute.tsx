import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth, type UserRole } from '../context/AuthContext';

interface Props {
  children: React.ReactNode;
  perfisPermitidos?: UserRole[];
}

export const ProtectedRoute: React.FC<Props> = ({ children, perfisPermitidos }) => {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div style={{ padding: '4rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
        A validar sessão...
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (perfisPermitidos && !perfisPermitidos.includes(user.perfil)) {
    return (
      <div style={{ padding: '4rem 1.5rem', textAlign: 'center' }}>
        <h2 style={{ fontSize: '1.3rem', fontWeight: 800, marginBottom: '0.5rem' }}>Acesso Restrito</h2>
        <p style={{ color: 'var(--text-secondary)' }}>
          O seu perfil ({user.perfil}) não tem permissão para aceder a esta área.
        </p>
      </div>
    );
  }

  return <>{children}</>;
};
