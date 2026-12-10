import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { Eye, EyeOff, QrCode } from 'lucide-react';

export const Login: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'credenciais' | 'qrcode'>('credenciais');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [qrTokenInput, setQrTokenInput] = useState('');
  const [mostrarPassword, setMostrarPassword] = useState(false);
  const [lembrarSessao, setLembrarSessao] = useState(true);
  const [erro, setErro] = useState<string | null>(null);
  const [aviso] = useState<string | null>(() => {
    if (sessionStorage.getItem('museu_sessao_expirada')) {
      sessionStorage.removeItem('museu_sessao_expirada');
      return 'A sua sessão expirou. Volte a autenticar-se.';
    }
    return null;
  });
  const [loading, setLoading] = useState(false);

  const [searchParams] = useSearchParams();
  const { login } = useAuth();
  const navigate = useNavigate();

  const autenticarPorQrToken = async (token: string) => {
    setErro(null);
    setLoading(true);
    try {
      const res = await api.post('/auth/qr-login/consumir', { token: token.trim() });
      login(res.data.token, res.data.utilizador);
      navigate('/backoffice');
    } catch (err: any) {
      setErro(err.response?.data?.mensagem || 'Código QR inválido ou expirado.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const qrToken = searchParams.get('qrToken');
    if (qrToken) {
      setActiveTab('qrcode');
      setQrTokenInput(qrToken);
      autenticarPorQrToken(qrToken);
    }
  }, [searchParams]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErro(null);
    setLoading(true);

    try {
      const res = await api.post('/auth/login', { username, password });
      login(res.data.token, res.data.utilizador);
      navigate('/backoffice');
    } catch (err: any) {
      setErro(err.response?.data?.mensagem || 'Credenciais inválidas ou erro de ligação ao servidor.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        minHeight: 'calc(100vh - 65px)',
        background: 'linear-gradient(135deg, #0F172A 0%, #1E293B 100%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '3rem 1.5rem',
      }}
    >
      <div
        style={{
          maxWidth: '1120px',
          width: '100%',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))',
          gap: '3.5rem',
          alignItems: 'center',
        }}
      >
        <div style={{ color: '#ffffff' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.9rem', marginBottom: '1.75rem' }}>
            <div
              style={{
                width: '46px',
                height: '46px',
                backgroundColor: '#4F46E5',
                borderRadius: '10px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 800,
                fontSize: '1.4rem',
                color: '#ffffff',
                boxShadow: '0 4px 12px rgba(79, 70, 229, 0.4)',
              }}
            >
              M
            </div>
            <div>
              <span style={{ display: 'block', fontSize: '1.5rem', fontWeight: 800, letterSpacing: '0.06em' }}>
                MUSEU VIVO
              </span>
              <span style={{ display: 'block', fontSize: '0.82rem', color: '#94A3B8', fontWeight: 500 }}>
                Plataforma Integrada de Gestão &amp; Guia Digital
              </span>
            </div>
          </div>

          <h1 style={{ fontSize: 'clamp(1.75rem, 3.5vw, 2.3rem)', fontWeight: 800, lineHeight: 1.25, marginBottom: '1rem', color: '#F8FAFC' }}>
            Acesso Restrito aos Colaboradores
          </h1>

          <p style={{ fontSize: '0.98rem', color: '#94A3B8', lineHeight: 1.6, marginBottom: '2rem', maxWidth: '460px' }}>
            Gestão de acervo de salas, pontos de interesse, percursos, gamificação, loja e suporte a visitantes em tempo real.
          </p>

          <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
            {[
              { label: 'Administrador', color: '#818CF8' },
              { label: 'Gestor', color: '#34D399' },
              { label: 'Utilizador', color: '#FBBF24' },
            ].map((p) => (
              <div
                key={p.label}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  backgroundColor: '#1E293B',
                  border: '1px solid #334155',
                  padding: '0.45rem 0.9rem',
                  borderRadius: '20px',
                  fontSize: '0.8rem',
                  fontWeight: 600,
                  color: '#E2E8F0',
                }}
              >
                <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: p.color }} />
                {p.label}
              </div>
            ))}
          </div>
        </div>

        <div
          style={{
            backgroundColor: '#FFFFFF',
            borderRadius: '16px',
            padding: '2.25rem',
            boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.3)',
            color: '#0F172A',
            maxWidth: '460px',
            width: '100%',
            justifySelf: 'center',
          }}
        >
          <div style={{ backgroundColor: '#F1F5F9', borderRadius: '8px', padding: '4px', display: 'flex', marginBottom: '1.5rem' }}>
            <button
              type="button"
              onClick={() => setActiveTab('credenciais')}
              style={{
                flex: 1,
                padding: '0.6rem',
                borderRadius: '6px',
                fontSize: '0.85rem',
                fontWeight: activeTab === 'credenciais' ? 700 : 500,
                backgroundColor: activeTab === 'credenciais' ? '#FFFFFF' : 'transparent',
                color: activeTab === 'credenciais' ? '#0F172A' : '#64748B',
              }}
            >
              Credenciais de Conta
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('qrcode')}
              style={{
                flex: 1,
                padding: '0.6rem',
                borderRadius: '6px',
                fontSize: '0.85rem',
                fontWeight: activeTab === 'qrcode' ? 700 : 500,
                backgroundColor: activeTab === 'qrcode' ? '#FFFFFF' : 'transparent',
                color: activeTab === 'qrcode' ? '#0F172A' : '#64748B',
              }}
            >
              Entrar com QR Code
            </button>
          </div>

          <div style={{ marginBottom: '1.35rem' }}>
            <h2 style={{ fontSize: '1.35rem', fontWeight: 800, color: '#0F172A', marginBottom: '0.2rem' }}>
              Autenticação Backoffice
            </h2>
            <p style={{ fontSize: '0.84rem', color: '#64748B' }}>Introduza os seus dados para aceder ao sistema</p>
          </div>

          {aviso && !erro && (
            <div style={{ padding: '0.75rem 1rem', backgroundColor: '#FEF3C7', color: '#92400E', border: '1px solid #FDE68A', borderRadius: '8px', fontSize: '0.84rem', marginBottom: '1.15rem' }}>
              {aviso}
            </div>
          )}

          {erro && (
            <div style={{ padding: '0.75rem 1rem', backgroundColor: '#FEF2F2', color: '#B91C1C', border: '1px solid #FECACA', borderRadius: '8px', fontSize: '0.84rem', marginBottom: '1.15rem' }}>
              {erro}
            </div>
          )}

          {activeTab === 'credenciais' ? (
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.15rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: '#334155', marginBottom: '0.35rem' }}>
                  Nome de Utilizador ou E-mail
                </label>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="ex: admin, gestor ou colaborador"
                  required
                  style={{ width: '100%', padding: '0.75rem 1rem', borderRadius: '8px', border: '1.5px solid #CBD5E1', fontSize: '0.9rem' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: '#334155', marginBottom: '0.35rem' }}>
                  Palavra-passe
                </label>
                <div style={{ position: 'relative' }}>
                  <input
                    type={mostrarPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••••••"
                    required
                    style={{ width: '100%', padding: '0.75rem 2.8rem 0.75rem 1rem', borderRadius: '8px', border: '1.5px solid #CBD5E1', fontSize: '0.9rem' }}
                  />
                  <button
                    type="button"
                    onClick={() => setMostrarPassword(!mostrarPassword)}
                    style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', background: 'none', color: '#94A3B8', display: 'flex' }}
                  >
                    {mostrarPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#475569', fontSize: '0.82rem', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={lembrarSessao}
                  onChange={(e) => setLembrarSessao(e.target.checked)}
                  style={{ accentColor: '#4F46E5', width: '16px', height: '16px' }}
                />
                Manter sessão iniciada
              </label>

              <button
                type="submit"
                disabled={loading}
                style={{
                  backgroundColor: '#4F46E5',
                  color: '#FFFFFF',
                  padding: '0.85rem',
                  borderRadius: '8px',
                  fontSize: '0.95rem',
                  fontWeight: 700,
                  boxShadow: '0 4px 10px rgba(79, 70, 229, 0.3)',
                }}
              >
                {loading ? 'A validar acesso...' : 'Entrar no Backoffice'}
              </button>
            </form>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                autenticarPorQrToken(qrTokenInput);
              }}
              style={{ textAlign: 'center', padding: '0.5rem 0' }}
            >
              <div
                style={{
                  width: '120px',
                  height: '120px',
                  margin: '0 auto 1rem auto',
                  backgroundColor: '#F8FAFC',
                  border: '1px solid #E2E8F0',
                  borderRadius: '12px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#0F172A',
                }}
              >
                <QrCode size={76} />
              </div>
              <p style={{ fontSize: '0.8rem', color: '#64748B', marginBottom: '0.9rem' }}>
                Leia o QR gerado no seu perfil já autenticado ou cole o token de emparelhamento:
              </p>
              <input
                type="text"
                value={qrTokenInput}
                onChange={(e) => setQrTokenInput(e.target.value)}
                placeholder="Token de emparelhamento QR"
                required
                style={{ width: '100%', padding: '0.65rem', borderRadius: '8px', border: '1.5px solid #CBD5E1', marginBottom: '0.85rem', fontSize: '0.85rem' }}
              />
              <button
                type="submit"
                disabled={loading}
                style={{ width: '100%', backgroundColor: '#4F46E5', color: '#FFFFFF', padding: '0.75rem', borderRadius: '8px', fontWeight: 700 }}
              >
                {loading ? 'A validar QR...' : 'Validar Token QR'}
              </button>
            </form>
          )}

          <div style={{ marginTop: '1.5rem', paddingTop: '1.15rem', borderTop: '1px solid #F1F5F9', textAlign: 'center' }}>
            <p style={{ fontSize: '0.82rem', color: '#64748B', marginBottom: '0.25rem' }}>
              Novo colaborador do museu?{' '}
              <Link to="/registo" style={{ color: '#4F46E5', fontWeight: 700 }}>
                Solicitar Registo
              </Link>
            </p>
            <p style={{ fontSize: '0.72rem', color: '#94A3B8' }}>
              (Contas de perfil "Utilizador" ficam pendentes de aprovação pelo Administrador)
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
