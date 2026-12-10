import React, { useCallback, useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowRight, Compass, Landmark, Mail, Shield, UserRound, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useVisitor } from '../context/VisitorContext';

const CHAVE_EQUIPA = 'museu_onboarding_equipa';
const CHAVE_VISITANTE = 'museu_onboarding_visitante';

export const WelcomeGate: React.FC = () => {
  const { codigoSessao, perfilVisitante, guardarPerfil, recarregarResumo } = useVisitor();
  const { user, isLoading } = useAuth();
  const location = useLocation();

  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [erro, setErro] = useState<string | null>(null);
  const [aGuardar, setAGuardar] = useState(false);
  const [aFechar, setAFechar] = useState(false);
  const [equipa, setEquipa] = useState(
    () => localStorage.getItem(CHAVE_EQUIPA) === '1'
  );
  const [visitanteSemDados, setVisitanteSemDados] = useState(
    () => localStorage.getItem(CHAVE_VISITANTE) === '1'
  );

  // Quem entra como equipa não volta a ver o ecrã de boas-vindas neste dispositivo.
  useEffect(() => {
    const entrouComoEquipa =
      !!user || location.pathname === '/login' || location.pathname === '/registo';

    if (entrouComoEquipa && !equipa) {
      localStorage.setItem(CHAVE_EQUIPA, '1');
      setEquipa(true);
    }
  }, [user, equipa, location.pathname]);

  const visivel =
    !isLoading &&
    !user &&
    !perfilVisitante &&
    !equipa &&
    !visitanteSemDados &&
    location.pathname !== '/login' &&
    location.pathname !== '/registo' &&
    !location.pathname.startsWith('/backoffice');

  const fecharSuavemente = useCallback((aoTerminar: () => void) => {
    const prefereMovimentoReduzido =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefereMovimentoReduzido) {
      aoTerminar();
      return;
    }

    setAFechar(true);
    window.setTimeout(() => {
      aoTerminar();
      setAFechar(false);
    }, 190);
  }, []);

  const entrarComoVisitante = useCallback(() => {
    if (aGuardar || aFechar) return;
    localStorage.setItem(CHAVE_VISITANTE, '1');
    if (!codigoSessao) {
      recarregarResumo().catch(() => {});
    }
    fecharSuavemente(() => {
      setVisitanteSemDados(true);
    });
  }, [aGuardar, aFechar, codigoSessao, recarregarResumo, fecharSuavemente]);

  useEffect(() => {
    if (!visivel) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        entrarComoVisitante();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [visivel, entrarComoVisitante]);

  if (!visivel) return null;

  const comecar = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!nome.trim()) {
      setErro('Indique o seu nome para personalizar ou entre como visitante.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setErro('Introduza um email válido.');
      return;
    }

    setErro(null);
    setAGuardar(true);
    await guardarPerfil(nome, email);
    setAGuardar(false);
  };

  return (
    <div
      className={`welcome-overlay${aFechar ? ' is-closing' : ''}`}
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          entrarComoVisitante();
        }
      }}
    >
      <div className="welcome-glow" style={{ top: '-8%', left: '-6%' }} aria-hidden="true" />
      <div className="welcome-glow welcome-glow-2" style={{ bottom: '-10%', right: '-4%' }} aria-hidden="true" />

      <div
        className="welcome-card"
        role="dialog"
        aria-modal="true"
        aria-labelledby="welcome-title"
        aria-describedby="welcome-desc"
      >
        <button
          type="button"
          className="welcome-close-btn"
          onClick={entrarComoVisitante}
          aria-label="Fechar e entrar como visitante"
          title="Entrar como visitante"
        >
          <X size={18} aria-hidden="true" />
        </button>

        <div className="welcome-icon" aria-hidden="true">
          <Landmark size={26} color="#FFFFFF" />
        </div>

        <span style={{ fontSize: '0.7rem', fontWeight: 800, letterSpacing: '0.18em', color: '#818CF8' }}>
          MUSEU VIVO
        </span>

        <h1
          id="welcome-title"
          style={{ fontSize: '1.5rem', fontWeight: 800, margin: '0.3rem 0 0.45rem', color: 'var(--text-primary)', lineHeight: 1.15 }}
        >
          Bem-vindo ao museu
        </h1>

        <p
          id="welcome-desc"
          style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', lineHeight: 1.55, marginBottom: '1.15rem' }}
        >
          Explore o museu à vontade. Pode entrar diretamente como visitante ou deixar os seus dados para personalizar a visita.
        </p>

        <form onSubmit={comecar} noValidate style={{ display: 'flex', flexDirection: 'column', gap: '0.7rem' }}>
          <label style={{ display: 'flex', flexDirection: 'column', gap: '0.32rem', fontSize: '0.76rem', fontWeight: 700, color: 'var(--text-secondary)' }}>
            Nome <span style={{ fontWeight: 500, color: 'var(--text-muted)' }}>(opcional)</span>
            <span className="welcome-input">
              <UserRound size={16} color="#818CF8" aria-hidden="true" />
              <input
                value={nome}
                onChange={(e) => {
                  setNome(e.target.value);
                  if (erro) setErro(null);
                }}
                placeholder="O seu nome"
                autoComplete="name"
              />
            </span>
          </label>

          <label style={{ display: 'flex', flexDirection: 'column', gap: '0.32rem', fontSize: '0.76rem', fontWeight: 700, color: 'var(--text-secondary)' }}>
            Email <span style={{ fontWeight: 500, color: 'var(--text-muted)' }}>(opcional)</span>
            <span className="welcome-input">
              <Mail size={16} color="#818CF8" aria-hidden="true" />
              <input
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (erro) setErro(null);
                }}
                placeholder="nome@exemplo.pt"
                autoComplete="email"
              />
            </span>
          </label>

          {erro && (
            <div
              role="alert"
              aria-live="polite"
              style={{ padding: '0.55rem 0.7rem', backgroundColor: '#FEF2F2', border: '1px solid #FECACA', borderRadius: '8px', color: '#B91C1C', fontSize: '0.78rem', fontWeight: 600 }}
            >
              {erro}
            </div>
          )}

          <button
            type="submit"
            disabled={aGuardar || aFechar}
            className="welcome-btn-primary"
            style={{ opacity: aGuardar ? 0.7 : 1 }}
          >
            {aGuardar ? 'A entrar...' : 'Começar visita'}
            {!aGuardar && <ArrowRight size={17} aria-hidden="true" />}
          </button>

          <button
            type="button"
            disabled={aGuardar || aFechar}
            onClick={entrarComoVisitante}
            className="welcome-btn-guest"
          >
            <Compass size={17} color="#818CF8" aria-hidden="true" />
            Entrar como visitante
          </button>
        </form>

        <div style={{ marginTop: '1rem', paddingTop: '0.85rem', borderTop: '1px solid var(--border-color)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem', flexWrap: 'wrap', fontSize: '0.72rem', color: 'var(--text-muted)' }}>
          <span>Sem registo obrigatório.</span>
          <Link
            to="/login"
            className="welcome-team-link"
            onClick={() => {
              localStorage.setItem(CHAVE_EQUIPA, '1');
              setEquipa(true);
            }}
            style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', color: '#818CF8', fontWeight: 700, borderRadius: '6px' }}
          >
            <Shield size={13} aria-hidden="true" /> Sou da equipa
          </Link>
        </div>
      </div>
    </div>
  );
};
