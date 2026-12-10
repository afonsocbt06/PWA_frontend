import React from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider } from './context/AuthContext';
import { VisitorProvider } from './context/VisitorContext';
import { NotificationProvider } from './context/NotificationContext';
import { Navbar } from './components/Navbar';
import { WelcomeGate } from './components/WelcomeGate';
import { ProtectedRoute } from './components/ProtectedRoute';

import { Home } from './pages/Home';
import { Login } from './pages/Login';
import { Registo } from './pages/Registo';
import { ScannerQR } from './pages/ScannerQR';
import { DetalheObra } from './pages/DetalheObra';
import { Percursos } from './pages/Percursos';
import { Loja } from './pages/Loja';
import { Apoio } from './pages/Apoio';

import { Dashboard } from './pages/Dashboard';
import { BackofficeConteudos } from './pages/backoffice/BackofficeConteudos';
import { BackofficePercursosDesafios } from './pages/backoffice/BackofficePercursosDesafios';
import { BackofficeLoja } from './pages/backoffice/BackofficeLoja';
import { BackofficeChatSatisfacao } from './pages/backoffice/BackofficeChatSatisfacao';
import { BackofficeUtilizadores } from './pages/backoffice/BackofficeUtilizadores';
import { BackofficePerfil } from './pages/backoffice/BackofficePerfil';

const AppShell: React.FC = () => {
  const location = useLocation();
  const isBackoffice = location.pathname.startsWith('/backoffice');

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar />
      <WelcomeGate />
      <main style={{ flex: 1 }}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/registo" element={<Registo />} />
          <Route path="/scan" element={<ScannerQR />} />
          <Route path="/obra/:id" element={<DetalheObra />} />
          <Route path="/percursos" element={<Percursos />} />
          <Route path="/loja" element={<Loja />} />
          <Route path="/apoio" element={<Apoio />} />

          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/backoffice"
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/backoffice/conteudos"
            element={
              <ProtectedRoute perfisPermitidos={['Administrador', 'Gestor', 'Utilizador']}>
                <BackofficeConteudos />
              </ProtectedRoute>
            }
          />
          <Route
            path="/backoffice/percursos"
            element={
              <ProtectedRoute perfisPermitidos={['Administrador', 'Gestor', 'Utilizador']}>
                <BackofficePercursosDesafios />
              </ProtectedRoute>
            }
          />
          <Route
            path="/backoffice/loja"
            element={
              <ProtectedRoute perfisPermitidos={['Administrador', 'Gestor', 'Utilizador']}>
                <BackofficeLoja />
              </ProtectedRoute>
            }
          />
          <Route
            path="/backoffice/chat"
            element={
              <ProtectedRoute perfisPermitidos={['Administrador', 'Gestor', 'Utilizador']}>
                <BackofficeChatSatisfacao />
              </ProtectedRoute>
            }
          />
          <Route
            path="/backoffice/utilizadores"
            element={
              <ProtectedRoute perfisPermitidos={['Administrador']}>
                <BackofficeUtilizadores />
              </ProtectedRoute>
            }
          />
          <Route
            path="/backoffice/perfil"
            element={
              <ProtectedRoute>
                <BackofficePerfil />
              </ProtectedRoute>
            }
          />
        </Routes>
      </main>
      {!isBackoffice && (
        <footer
          style={{
            borderTop: '1px solid var(--border-color)',
            backgroundColor: 'var(--bg-surface)',
            padding: '1.5rem',
            fontSize: '0.8rem',
            color: 'var(--text-muted)',
          }}
        >
          <div
            style={{
              maxWidth: '1280px',
              margin: '0 auto',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '1rem',
            }}
          >
            <div>
              <span style={{ fontWeight: 700, color: 'var(--text-primary)' }}>MUSEU VIVO</span> — Plataforma
              Integrada de Gestão &amp; Guia do Visitante © 2026.
            </div>
            <div style={{ display: 'flex', gap: '1.25rem' }}>
              <a href="/percursos">Percursos</a>
              <a href="/loja">Loja</a>
              <a href="/apoio">Apoio</a>
              <a href="/login" style={{ color: '#4F46E5', fontWeight: 600 }}>
                Backoffice
              </a>
            </div>
          </div>
        </footer>
      )}
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <ThemeProvider>
      <AuthProvider>
        <VisitorProvider>
          <BrowserRouter>
            <NotificationProvider>
              <AppShell />
            </NotificationProvider>
          </BrowserRouter>
        </VisitorProvider>
      </AuthProvider>
    </ThemeProvider>
  );
};

export default App;
