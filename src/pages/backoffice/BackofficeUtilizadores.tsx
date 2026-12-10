import React, { useEffect, useState } from 'react';
import { api } from '../../services/api';
import { type UserRole } from '../../context/AuthContext';
import { BackofficeLayout } from '../../components/BackofficeLayout';
import { UserPlus } from 'lucide-react';

interface UserRow {
  _id: string;
  nome: string;
  username: string;
  email: string;
  perfil: UserRole;
  estado: 'pendente' | 'ativo' | 'rejeitado';
}

export const BackofficeUtilizadores: React.FC = () => {
  const [utilizadores, setUtilizadores] = useState<UserRow[]>([]);
  const [nome, setNome] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [perfil, setPerfil] = useState<UserRole>('Gestor');
  const [msg, setMsg] = useState<string | null>(null);

  const carregar = async () => {
    const res = await api.get('/auth/utilizadores');
    setUtilizadores(res.data.dados || []);
  };

  useEffect(() => {
    carregar();
  }, []);

  const criarConta = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(null);
    try {
      const res = await api.post('/auth/admin/criar-utilizador', { nome, username, email, password, perfil });
      setMsg(res.data.mensagem);
      setNome('');
      setUsername('');
      setEmail('');
      setPassword('');
      carregar();
    } catch (err: any) {
      setMsg(err.response?.data?.mensagem || 'Erro ao criar conta.');
    }
  };

  const alterarUtilizador = async (id: string, novoPerfil: UserRole, novoEstado: string) => {
    await api.patch(`/auth/utilizadores/${id}`, { perfil: novoPerfil, estado: novoEstado });
    carregar();
  };

  return (
    <BackofficeLayout title="Gestão de Contas e Perfis RBAC" breadcrumb="Backoffice / Administração">
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '1.5rem', alignItems: 'start' }}>
        {/* Criar conta com perfil atribuído */}
        <div style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '12px', padding: '1.4rem' }}>
          <h2 style={{ fontSize: '1.05rem', fontWeight: 800, marginBottom: '0.9rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <UserPlus size={18} color="#4F46E5" /> Criar Nova Conta
          </h2>
          {msg && <div style={{ padding: '0.6rem', backgroundColor: '#EEF2FF', color: '#4338CA', borderRadius: '6px', fontSize: '0.8rem', marginBottom: '0.85rem' }}>{msg}</div>}
          <form onSubmit={criarConta} style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
            <input placeholder="Nome completo" value={nome} onChange={(e) => setNome(e.target.value)} required style={{ padding: '0.6rem', borderRadius: '6px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-input)', color: 'var(--text-primary)' }} />
            <input placeholder="Username" value={username} onChange={(e) => setUsername(e.target.value)} required style={{ padding: '0.6rem', borderRadius: '6px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-input)', color: 'var(--text-primary)' }} />
            <input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} required style={{ padding: '0.6rem', borderRadius: '6px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-input)', color: 'var(--text-primary)' }} />
            <input type="password" minLength={6} placeholder="Palavra-passe" value={password} onChange={(e) => setPassword(e.target.value)} required style={{ padding: '0.6rem', borderRadius: '6px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-input)', color: 'var(--text-primary)' }} />
            <select value={perfil} onChange={(e) => setPerfil(e.target.value as UserRole)} style={{ padding: '0.6rem', borderRadius: '6px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-input)', color: 'var(--text-primary)' }}>
              <option value="Administrador">Administrador</option>
              <option value="Gestor">Gestor</option>
              <option value="Utilizador">Utilizador</option>
            </select>
            <button type="submit" style={{ backgroundColor: '#4F46E5', color: '#FFFFFF', padding: '0.7rem', borderRadius: '8px', fontWeight: 700 }}>
              Criar Conta Ativa
            </button>
          </form>
        </div>

        {/* Lista de Utilizadores */}
        <div style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '12px', padding: '1.4rem', gridColumn: 'span 1' }}>
          <h2 style={{ fontSize: '1.05rem', fontWeight: 800, marginBottom: '0.9rem' }}>Contas do Backoffice ({utilizadores.length})</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {utilizadores.map((u) => (
              <div key={u._id} style={{ padding: '0.85rem', borderRadius: '8px', backgroundColor: 'var(--bg-input)', border: '1px solid var(--border-color)', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>{u.nome}</div>
                    <div style={{ fontSize: '0.74rem', color: 'var(--text-secondary)' }}>@{u.username} • {u.email}</div>
                  </div>
                  <span
                    style={{
                      padding: '0.2rem 0.5rem',
                      borderRadius: '10px',
                      fontSize: '0.7rem',
                      fontWeight: 700,
                      backgroundColor: u.estado === 'ativo' ? '#ECFDF5' : u.estado === 'pendente' ? '#FEF3C7' : '#FEE2E2',
                      color: u.estado === 'ativo' ? '#059669' : u.estado === 'pendente' ? '#D97706' : '#DC2626',
                    }}
                  >
                    {u.estado}
                  </span>
                </div>

                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                  <select
                    value={u.perfil}
                    onChange={(e) => alterarUtilizador(u._id, e.target.value as UserRole, u.estado)}
                    style={{ padding: '0.35rem 0.5rem', borderRadius: '6px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-surface)', color: 'var(--text-primary)', fontSize: '0.78rem' }}
                  >
                    <option value="Administrador">Administrador</option>
                    <option value="Gestor">Gestor</option>
                    <option value="Utilizador">Utilizador</option>
                  </select>

                  <select
                    value={u.estado}
                    onChange={(e) => alterarUtilizador(u._id, u.perfil, e.target.value)}
                    style={{ padding: '0.35rem 0.5rem', borderRadius: '6px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-surface)', color: 'var(--text-primary)', fontSize: '0.78rem' }}
                  >
                    <option value="ativo">Ativo</option>
                    <option value="pendente">Pendente</option>
                    <option value="rejeitado">Rejeitado</option>
                  </select>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </BackofficeLayout>
  );
};
