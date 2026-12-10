import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowRight, Landmark, Mail, Shield, UserRound } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useVisitor } from '../context/VisitorContext';

const CHAVE_EQUIPA = 'museu_onboarding_equipa';

export const WelcomeGate: React.FC = () => {
  const { perfilVisitante, guardarPerfil } = useVisitor();
  const { user, isLoading } = useAuth();
  const location = useLocation();

  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [erro, setErro] = useState<string | null>(null);
  const [aGuardar, setAGuardar] = useState(false);
  const [equipa, setEquipa] = useState(
    () => localStorage.getItem(CHAVE_EQUIPA) === '1'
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

  if (isLoading || user || perfilVisitante || equipa) return null;
  if (location.pathname === '/login' || location.pathname === '/registo') return null;
  if (location.pathname.startsWith('/backoffice')) return null;

  const comecar = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!nome.trim()) {
      setErro('Indique o seu nome para continuar.');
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
    <div className="welcome-overlay">
      <div className="welcome-glow" style={{ top: '-8%', left: '-6%' }} />
      <div className="welcome-glow welcome-glow-2" style={{ bottom: '-10%', right: '-4%' }} />

      <div className="welcome-card">
        <div className="welcome-icon">
          <Landmark size={30} color="#FFFFFF" />
        </div>

        <span style={{ fontSize: '0.7rem', fontWeight: 800, letterSpacing: '0.18em', color: '#6366F1' }}>
          MUSEU VIVO
        </span>

        <h1 style={{ fontSize: '1.55rem', fontWeight: 800, margin: '0.35rem 0 0.5rem', color: 'var(--text-primary)', lineHeight: 1.15 }}>
          Bem-vindo ao museu
        </h1>

        <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', lineHeight: 1.55, marginBottom: '1.35rem' }}>
          Antes de começar, diga-nos quem é. Assim personalizamos a sua visita e conseguimos dar-lhe um apoio mais próximo.
        </p>

        <form onSubmit={comecar} style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
          <label style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', fontSize: '0.76rem', fontWeight: 700, color: 'var(--text-secondary)' }}>
            Nome
            <span className="welcome-input">
              <UserRound size={16} color="#6366F1" />
              <input
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                placeholder="O seu nome"
                autoComplete="name"
                autoFocus
              />
            </span>
          </label>

          <label style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', fontSize: '0.76rem', fontWeight: 700, color: 'var(--text-secondary)' }}>
            Email
            <span className="welcome-input">
              <Mail size={16} color="#6366F1" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nome@exemplo.pt"
                autoComplete="email"
              />
            </span>
          </label>

          {erro && (
            <div style={{ padding: '0.55rem 0.7rem', backgroundColor: '#FEF2F2', border: '1px solid #FECACA', borderRadius: '8px', color: '#B91C1C', fontSize: '0.78rem', fontWeight: 600 }}>
              {erro}
            </div>
          )}

          <button
            type="submit"
            disabled={aGuardar}
            style={{
              marginTop: '0.25rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.45rem',
              padding: '0.85rem',
              borderRadius: '10px',
              background: 'linear-gradient(135deg, #4F46E5, #7C3AED)',
              color: '#FFFFFF',
              fontWeight: 800,
              fontSize: '0.9rem',
              boxShadow: '0 10px 24px rgba(79, 70, 229, 0.35)',
              opacity: aGuardar ? 0.7 : 1,
            }}
          >
            {aGuardar ? 'A entrar...' : 'Começar visita'}
            {!aGuardar && <ArrowRight size={17} />}
          </button>
        </form>

        <div style={{ marginTop: '1.15rem', paddingTop: '0.9rem', borderTop: '1px solid var(--border-color)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem', flexWrap: 'wrap', fontSize: '0.7rem', color: 'var(--text-muted)' }}>
          <span>Guardado apenas neste dispositivo.</span>
          <Link
            to="/login"
            onClick={() => {
              localStorage.setItem(CHAVE_EQUIPA, '1');
              setEquipa(true);
            }}
            style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', color: '#4F46E5', fontWeight: 700 }}
          >
            <Shield size={13} /> Sou da equipa
          </Link>
        </div>
      </div>
    </div>
  );
};
