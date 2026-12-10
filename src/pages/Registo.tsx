import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../services/api';

export const Registo: React.FC = () => {
  const [nome, setNome] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [mensagem, setMensagem] = useState<string | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErro(null);
    setMensagem(null);
    setLoading(true);
    try {
      const res = await api.post('/auth/registo', { nome, username, email, password });
      setMensagem(res.data.mensagem);
      setNome('');
      setUsername('');
      setEmail('');
      setPassword('');
    } catch (err: any) {
      setErro(err.response?.data?.mensagem || 'Erro ao efetuar registo.');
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
        padding: '2rem 1rem',
      }}
    >
      <div
        style={{
          backgroundColor: '#FFFFFF',
          borderRadius: '16px',
          padding: '2.25rem',
          maxWidth: '460px',
          width: '100%',
          color: '#0F172A',
          boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.3)',
        }}
      >
        <h1 style={{ fontSize: '1.45rem', fontWeight: 800, marginBottom: '0.25rem' }}>
          Registo de Colaborador
        </h1>
        <p style={{ fontSize: '0.84rem', color: '#64748B', marginBottom: '1.25rem' }}>
          As novas contas nascem com o perfil <strong>Utilizador</strong> e aguardam aprovação de um Administrador.
        </p>

        {mensagem && (
          <div style={{ padding: '0.8rem', borderRadius: '8px', backgroundColor: '#ECFDF5', color: '#065F46', fontSize: '0.84rem', fontWeight: 600, marginBottom: '1rem' }}>
            {mensagem}
          </div>
        )}
        {erro && (
          <div style={{ padding: '0.8rem', borderRadius: '8px', backgroundColor: '#FEF2F2', color: '#B91C1C', fontSize: '0.84rem', marginBottom: '1rem' }}>
            {erro}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: '0.3rem' }}>Nome Completo</label>
            <input
              type="text"
              required
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              style={{ width: '100%', padding: '0.7rem', borderRadius: '8px', border: '1.5px solid #CBD5E1' }}
            />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: '0.3rem' }}>Username</label>
            <input
              type="text"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              style={{ width: '100%', padding: '0.7rem', borderRadius: '8px', border: '1.5px solid #CBD5E1' }}
            />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: '0.3rem' }}>E-mail</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              style={{ width: '100%', padding: '0.7rem', borderRadius: '8px', border: '1.5px solid #CBD5E1' }}
            />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: '0.3rem' }}>Palavra-passe (mín. 6 caracteres)</label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              style={{ width: '100%', padding: '0.7rem', borderRadius: '8px', border: '1.5px solid #CBD5E1' }}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            style={{ backgroundColor: '#4F46E5', color: '#FFFFFF', padding: '0.8rem', borderRadius: '8px', fontWeight: 700, marginTop: '0.25rem' }}
          >
            {loading ? 'A submeter...' : 'Solicitar Registo'}
          </button>
        </form>

        <div style={{ marginTop: '1.25rem', textAlign: 'center', fontSize: '0.82rem', color: '#64748B' }}>
          Já tem conta aprovada?{' '}
          <Link to="/login" style={{ color: '#4F46E5', fontWeight: 700 }}>
            Voltar ao Login
          </Link>
        </div>
      </div>
    </div>
  );
};
