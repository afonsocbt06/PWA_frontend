import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import {
  LayoutDashboard,
  Image as ImageIcon,
  Map,
  ShoppingBag,
  MessageSquare,
  Users,
  UserCheck,
  LogOut,
  Sun,
  Moon,
  ExternalLink,
  Menu,
  X,
} from 'lucide-react';

export const BackofficeLayout: React.FC<{ title: string; breadcrumb: string; children: React.ReactNode }> = ({
  title,
  breadcrumb,
  children,
}) => {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();
  const [menuAberto, setMenuAberto] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = [
    { path: '/backoffice', label: 'Dashboard Geral', icon: LayoutDashboard, roles: ['Administrador', 'Gestor'] },
    { path: '/backoffice/conteudos', label: 'Salas, Obras & Layouts', icon: ImageIcon, roles: ['Administrador', 'Gestor', 'Utilizador'] },
    { path: '/backoffice/percursos', label: 'Percursos & Desafios', icon: Map, roles: ['Administrador', 'Gestor', 'Utilizador'] },
    { path: '/backoffice/loja', label: 'Loja & Encomendas', icon: ShoppingBag, roles: ['Administrador', 'Gestor', 'Utilizador'] },
    { path: '/backoffice/chat', label: 'Chat & Satisfação', icon: MessageSquare, roles: ['Administrador', 'Gestor', 'Utilizador'] },
    { path: '/backoffice/utilizadores', label: 'Contas & Perfis', icon: Users, roles: ['Administrador'] },
    { path: '/backoffice/perfil', label: 'O Meu Perfil & QR', icon: UserCheck, roles: ['Administrador', 'Gestor', 'Utilizador'] },
  ].filter((item) => !user || item.roles.includes(user.perfil));

  return (
    <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: 'var(--bg-primary)' }}>
      {/* Sidebar Desktop + Drawer Mobile */}
      <aside
        className={`bo-sidebar ${menuAberto ? 'open' : ''}`}
        style={{
          width: '260px',
          backgroundColor: 'var(--sidebar-bg)',
          color: '#FFFFFF',
          display: 'flex',
          flexDirection: 'column',
          flexShrink: 0,
          position: 'sticky',
          top: 0,
          height: '100vh',
          zIndex: 120,
        }}
      >
        <div style={{ padding: '1.25rem', borderBottom: '1px solid #1E293B', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Link to="/backoffice" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div style={{ width: '36px', height: '36px', borderRadius: '8px', backgroundColor: '#4F46E5', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '1.1rem' }}>
              M
            </div>
            <div>
              <div style={{ fontSize: '0.98rem', fontWeight: 800, letterSpacing: '0.04em' }}>MUSEU VIVO</div>
              <div style={{ fontSize: '0.68rem', color: '#94A3B8' }}>Backoffice de Gestão</div>
            </div>
          </Link>
          <button onClick={() => setMenuAberto(false)} className="bo-mobile-only" style={{ background: 'none', color: '#94A3B8' }}>
            <X size={20} />
          </button>
        </div>

        <nav style={{ flex: 1, padding: '1rem 0.75rem', display: 'flex', flexDirection: 'column', gap: '0.35rem', overflowY: 'auto' }}>
          {navItems.map((item) => {
            const Icon = item.icon;
            const ativo = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setMenuAberto(false)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.75rem',
                  padding: '0.7rem 0.9rem',
                  borderRadius: '8px',
                  backgroundColor: ativo ? '#1E293B' : 'transparent',
                  borderLeft: ativo ? '3px solid #6366F1' : '3px solid transparent',
                  color: ativo ? '#FFFFFF' : '#94A3B8',
                  fontSize: '0.86rem',
                  fontWeight: ativo ? 700 : 500,
                }}
              >
                <Icon size={17} color={ativo ? '#818CF8' : '#64748B'} />
                <span>{item.label}</span>
              </Link>
            );
          })}

          <Link
            to="/"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.75rem',
              padding: '0.7rem 0.9rem',
              borderRadius: '8px',
              color: '#34D399',
              fontSize: '0.84rem',
              fontWeight: 600,
              marginTop: '0.75rem',
            }}
          >
            <ExternalLink size={16} />
            <span>Ver Guia Público</span>
          </Link>
        </nav>

        <div style={{ padding: '1rem', borderTop: '1px solid #1E293B' }}>
          <div
            style={{
              backgroundColor: '#1E293B',
              borderRadius: '10px',
              padding: '0.7rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '0.5rem',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', minWidth: 0 }}>
              <div
                style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '50%',
                  backgroundColor: '#3B82F6',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 800,
                  fontSize: '0.8rem',
                  flexShrink: 0,
                }}
              >
                {user?.nome?.charAt(0) || 'U'}
              </div>
              <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: '0.78rem', fontWeight: 700, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {user?.nome}
                </div>
                <div style={{ fontSize: '0.66rem', color: '#10B981', fontWeight: 600 }}>Perfil: {user?.perfil}</div>
              </div>
            </div>
            <button onClick={handleLogout} title="Terminar Sessão" style={{ background: 'none', color: '#F87171', padding: '4px' }}>
              <LogOut size={16} />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
        <header
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderBottom: '1px solid var(--border-color)',
            padding: '0.85rem 1.5rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '1rem',
            position: 'sticky',
            top: 0,
            zIndex: 40,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <button onClick={() => setMenuAberto(true)} className="bo-mobile-only" style={{ background: 'var(--bg-input)', padding: '6px', borderRadius: '6px', color: 'var(--text-primary)' }}>
              <Menu size={20} />
            </button>
            <div>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>{breadcrumb}</div>
              <h1 style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--text-primary)' }}>{title}</h1>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <button
              onClick={toggleTheme}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.4rem',
                padding: '0.4rem 0.75rem',
                borderRadius: '20px',
                backgroundColor: 'var(--bg-input)',
                border: '1px solid var(--border-color)',
                color: 'var(--text-primary)',
                fontSize: '0.78rem',
                fontWeight: 600,
              }}
            >
              {theme === 'light' ? <Sun size={14} color="#D97706" /> : <Moon size={14} color="#818CF8" />}
              <span>{theme === 'light' ? 'Claro' : 'Escuro'}</span>
            </button>
          </div>
        </header>

        <div style={{ padding: '1.5rem', flex: 1 }}>{children}</div>
      </div>
    </div>
  );
};
