import React, { useState } from 'react';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { BackofficeLayout } from '../../components/BackofficeLayout';
import { QrCode } from 'lucide-react';

export const BackofficePerfil: React.FC = () => {
  const { user, carregarPerfil } = useAuth();
  const [nome, setNome] = useState(user?.nome || '');
  const [email, setEmail] = useState(user?.email || '');
  const [msgPerfil, setMsgPerfil] = useState<string | null>(null);

  const [passwordAtual, setPasswordAtual] = useState('');
  const [novaPassword, setNovaPassword] = useState('');
  const [msgPass, setMsgPass] = useState<string | null>(null);

  const [qrData, setQrData] = useState<{ token: string; qrDataUrl: string; loginUrl: string } | null>(null);

  const guardarPerfil = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsgPerfil(null);
    try {
      const res = await api.put('/auth/perfil', { nome, email });
      setMsgPerfil(res.data.mensagem);
      await carregarPerfil();
    } catch (err: any) {
      setMsgPerfil(err.response?.data?.mensagem || 'Erro ao atualizar perfil.');
    }
  };

  const mudarPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsgPass(null);
    try {
      const res = await api.put('/auth/alterar-password', { passwordAtual, novaPassword });
      setMsgPass(res.data.mensagem);
      setPasswordAtual('');
      setNovaPassword('');
    } catch (err: any) {
      setMsgPass(err.response?.data?.mensagem || 'Erro ao alterar password.');
    }
  };

  const gerarQr = async () => {
    const res = await api.post('/auth/qr-login/gerar');
    setQrData(res.data);
  };

  return (
    <BackofficeLayout title="O Meu Perfil & Autenticação QR" breadcrumb="Backoffice / Perfil">
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.5rem' }}>
        {/* Dados de Perfil */}
        <div style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '12px', padding: '1.4rem' }}>
          <h2 style={{ fontSize: '1.05rem', fontWeight: 800, marginBottom: '1rem' }}>Dados da Conta</h2>
          {msgPerfil && <div style={{ padding: '0.6rem', backgroundColor: '#EEF2FF', color: '#4338CA', borderRadius: '6px', fontSize: '0.82rem', marginBottom: '0.9rem' }}>{msgPerfil}</div>}
          <form onSubmit={guardarPerfil} style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, marginBottom: '0.25rem' }}>Nome</label>
              <input value={nome} onChange={(e) => setNome(e.target.value)} required style={{ width: '100%', padding: '0.6rem', borderRadius: '6px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-input)', color: 'var(--text-primary)' }} />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, marginBottom: '0.25rem' }}>Email</label>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required style={{ width: '100%', padding: '0.6rem', borderRadius: '6px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-input)', color: 'var(--text-primary)' }} />
            </div>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
              Username: <strong>{user?.username}</strong> • Perfil: <strong>{user?.perfil}</strong>
            </div>
            <button type="submit" style={{ backgroundColor: '#4F46E5', color: '#FFFFFF', padding: '0.7rem', borderRadius: '8px', fontWeight: 700 }}>
              Guardar Alterações
            </button>
          </form>
        </div>

        {/* Alterar Password */}
        <div style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '12px', padding: '1.4rem' }}>
          <h2 style={{ fontSize: '1.05rem', fontWeight: 800, marginBottom: '1rem' }}>Alterar Palavra-passe</h2>
          {msgPass && <div style={{ padding: '0.6rem', backgroundColor: '#EEF2FF', color: '#4338CA', borderRadius: '6px', fontSize: '0.82rem', marginBottom: '0.9rem' }}>{msgPass}</div>}
          <form onSubmit={mudarPassword} style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, marginBottom: '0.25rem' }}>Password Atual</label>
              <input type="password" value={passwordAtual} onChange={(e) => setPasswordAtual(e.target.value)} required style={{ width: '100%', padding: '0.6rem', borderRadius: '6px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-input)', color: 'var(--text-primary)' }} />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, marginBottom: '0.25rem' }}>Nova Password</label>
              <input type="password" minLength={6} value={novaPassword} onChange={(e) => setNovaPassword(e.target.value)} required style={{ width: '100%', padding: '0.6rem', borderRadius: '6px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-input)', color: 'var(--text-primary)' }} />
            </div>
            <button type="submit" style={{ backgroundColor: '#0F172A', color: '#FFFFFF', padding: '0.7rem', borderRadius: '8px', fontWeight: 700 }}>
              Atualizar Palavra-passe
            </button>
          </form>
        </div>

        {/* Login por QR Code noutro dispositivo */}
        <div style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '12px', padding: '1.4rem' }}>
          <h2 style={{ fontSize: '1.05rem', fontWeight: 800, marginBottom: '0.4rem' }}>Iniciar Sessão Noutro Dispositivo (QR)</h2>
          <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginBottom: '1rem' }}>
            Gere um código QR temporário (válido por 5 minutos) para abrir a sua sessão noutro telemóvel ou computador.
          </p>
          <button
            onClick={gerarQr}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.45rem',
              backgroundColor: '#4F46E5',
              color: '#FFFFFF',
              padding: '0.65rem 1rem',
              borderRadius: '8px',
              fontWeight: 700,
              fontSize: '0.84rem',
            }}
          >
            <QrCode size={17} /> Gerar Código QR de Login
          </button>

          {qrData && (
            <div style={{ marginTop: '1.25rem', textAlign: 'center', padding: '1rem', backgroundColor: '#FFFFFF', borderRadius: '10px', color: '#0F172A' }}>
              <img src={qrData.qrDataUrl} alt="QR Login" style={{ width: '170px', height: '170px' }} />
              <div style={{ fontSize: '0.72rem', fontFamily: 'monospace', marginTop: '0.5rem', wordBreak: 'break-all' }}>
                Token: {qrData.token}
              </div>
            </div>
          )}
        </div>
      </div>
    </BackofficeLayout>
  );
};
