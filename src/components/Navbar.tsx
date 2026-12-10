import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { useVisitor } from '../context/VisitorContext';
import {
  Sun,
  Moon,
  LogOut,
  Shield,
  Map,
  QrCode,
  ShoppingBag,
  MessageSquare,
  Home as HomeIcon,
} from 'lucide-react';

export const Navbar: React.FC = () => {
  const { theme, toggleTheme } = useTheme();
  const { user, logout } = useAuth();
  const { codigoSessao, perfilVisitante, resumo, totalItensCarrinho } = useVisitor();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const isBackofficeRoute = location.pathname.startsWith('/backoffice');

  // No backoffice desktop, o BackofficeLayout já tem a sua barra lateral completa
  if (isBackofficeRoute && user) {
    return null;
  }

  const p = location.pathname;

  return (
    <>
      <header
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderBottom: '1px solid var(--border-color)',
          position: 'sticky',
          top: 0,
          zIndex: 50,
          boxShadow: 'var(--card-shadow)',
          transition: 'background-color 0.2s ease, border-color 0.2s ease',
        }}
      >
        <div
          style={{
            maxWidth: '1280px',
            margin: '0 auto',
            padding: '0.75rem 1rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '0.75rem',
          }}
        >
          <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', flexShrink: 0 }}>
            <div
              style={{
                width: '36px',
                height: '36px',
                backgroundColor: '#4F46E5',
                borderRadius: '8px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 800,
                fontSize: '1.2rem',
                color: '#FFFFFF',
                boxShadow: '0 2px 5px rgba(79, 70, 229, 0.35)',
              }}
            >
              M
            </div>
            <div>
              <span
                style={{
                  display: 'block',
                  fontSize: '1.05rem',
                  fontWeight: 800,
                  letterSpacing: '0.04em',
                  color: 'var(--text-primary)',
                  lineHeight: 1.1,
                }}
              >
                MUSEU VIVO
              </span>
              <span
                style={{
                  display: 'block',
                  fontSize: '0.68rem',
                  color: 'var(--text-secondary)',
                  fontWeight: 600,
                }}
              >
                Guia Digital do Visitante
              </span>
            </div>
          </Link>

          <nav className="desktop-nav" style={{ alignItems: 'center', gap: '1.4rem' }}>
            <Link to="/" style={{ fontSize: '0.88rem', fontWeight: 600, color: p === '/' ? '#4F46E5' : 'var(--text-secondary)' }}>
              Guia
            </Link>
            <Link to="/percursos" style={{ fontSize: '0.88rem', fontWeight: 600, color: p.startsWith('/percursos') ? '#4F46E5' : 'var(--text-secondary)' }}>
              Percursos
            </Link>
            <Link to="/scan" style={{ fontSize: '0.88rem', fontWeight: 600, color: p === '/scan' ? '#4F46E5' : 'var(--text-secondary)' }}>
              Ler QR
            </Link>
            <Link to="/loja" style={{ fontSize: '0.88rem', fontWeight: 600, color: p === '/loja' ? '#4F46E5' : 'var(--text-secondary)' }}>
              Loja {totalItensCarrinho > 0 ? `(${totalItensCarrinho})` : ''}
            </Link>
            <Link to="/apoio" style={{ fontSize: '0.88rem', fontWeight: 600, color: p === '/apoio' ? '#4F46E5' : 'var(--text-secondary)' }}>
              Apoio &amp; Avaliação
            </Link>
            {user && (
              <Link to="/backoffice" style={{ fontSize: '0.88rem', fontWeight: 700, color: '#4F46E5' }}>
                Backoffice
              </Link>
            )}
          </nav>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexShrink: 0 }}>
            {!user && codigoSessao && (
              <Link
                to="/percursos"
                title={`Sessão #${codigoSessao}${perfilVisitante ? ` • ${perfilVisitante.email}` : ''}`}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                  backgroundColor: 'var(--accent-light)',
                  border: '1px solid var(--accent-badge)',
                  padding: '0.3rem 0.6rem',
                  borderRadius: '14px',
                  fontSize: '0.72rem',
                  fontWeight: 700,
                  color: '#4F46E5',
                  whiteSpace: 'nowrap',
                  maxWidth: '190px',
                  overflow: 'hidden',
                }}
              >
                <span style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: '#10B981', flexShrink: 0 }} />
                <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {perfilVisitante?.nome || `#${codigoSessao}`} {resumo ? `• ${resumo.pontuacaoTotal} XP` : ''}
                </span>
              </Link>
            )}

            <button
              onClick={toggleTheme}
              title={`Mudar para tema ${theme === 'light' ? 'escuro' : 'claro'}`}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: '32px',
                height: '32px',
                borderRadius: '50%',
                backgroundColor: 'var(--bg-input)',
                color: 'var(--text-primary)',
                border: '1px solid var(--border-color)',
                flexShrink: 0,
              }}
            >
              {theme === 'light' ? <Sun size={15} color="#D97706" /> : <Moon size={15} color="#818CF8" />}
            </button>

            {user ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <Link
                  to="/backoffice"
                  className="desktop-nav"
                  style={{
                    alignItems: 'center',
                    gap: '0.35rem',
                    padding: '0.4rem 0.8rem',
                    borderRadius: '6px',
                    backgroundColor: '#4F46E5',
                    color: '#FFFFFF',
                    fontSize: '0.8rem',
                    fontWeight: 700,
                  }}
                >
                  <Shield size={14} />
                  <span>Painel ({user.perfil})</span>
                </Link>
                <button
                  onClick={handleLogout}
                  title="Sair"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    width: '32px',
                    height: '32px',
                    borderRadius: '6px',
                    backgroundColor: '#FEE2E2',
                    color: '#DC2626',
                  }}
                >
                  <LogOut size={15} />
                </button>
              </div>
            ) : (
              <Link
                to="/login"
                className="desktop-nav"
                style={{
                  alignItems: 'center',
                  gap: '0.35rem',
                  padding: '0.4rem 0.8rem',
                  borderRadius: '6px',
                  backgroundColor: '#4F46E5',
                  color: '#FFFFFF',
                  fontSize: '0.8rem',
                  fontWeight: 700,
                  whiteSpace: 'nowrap',
                }}
              >
                <Shield size={14} />
                <span>Backoffice</span>
              </Link>
            )}
          </div>
        </div>
      </header>

      <nav className="mobile-bottom-nav">
        <Link to="/" className={`bottom-nav-item ${p === '/' ? 'active' : ''}`}>
          <HomeIcon size={20} />
          <span>Início</span>
        </Link>

        <Link to="/percursos" className={`bottom-nav-item ${p.startsWith('/percursos') ? 'active' : ''}`}>
          <Map size={20} />
          <span>Percursos</span>
        </Link>

        <button onClick={() => navigate('/scan')} className="qr-floating-btn" title="Ler Código QR">
          <QrCode size={22} color="#FFFFFF" />
        </button>

        <Link to="/loja" className={`bottom-nav-item ${p === '/loja' ? 'active' : ''}`} style={{ position: 'relative' }}>
          <ShoppingBag size={20} />
          <span>Loja</span>
          {totalItensCarrinho > 0 && (
            <span
              style={{
                position: 'absolute',
                top: 2,
                right: 6,
                backgroundColor: '#EF4444',
                color: '#FFFFFF',
                borderRadius: '50%',
                width: '15px',
                height: '15px',
                fontSize: '0.62rem',
                fontWeight: 800,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              {totalItensCarrinho}
            </span>
          )}
        </Link>

        <Link to="/apoio" className={`bottom-nav-item ${p === '/apoio' ? 'active' : ''}`}>
          <MessageSquare size={20} />
          <span>Apoio</span>
        </Link>
      </nav>
    </>
  );
};
