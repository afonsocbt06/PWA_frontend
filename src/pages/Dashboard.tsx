import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { BackofficeLayout } from '../components/BackofficeLayout';
import { Users, CheckCircle, Star, ShoppingBag, MessageSquare } from 'lucide-react';

interface DashboardData {
  kpis: {
    visitasIniciadas: number;
    percursosConcluidos: number;
    respostasSatisfacao: number;
    totalEncomendas: number;
    encomendasPendentes: number;
    mediaSatisfacao: number;
    contasPendentes: number;
  };
  serieTemporal: { periodo: string; visitas: number; concluidos: number }[];
  pontosMaisVisitados: {
    _id: string;
    titulo: string;
    visitasContador: number;
    estado: string;
    sala?: { nome: string };
  }[];
}

interface PendenteUser {
  _id: string;
  nome: string;
  email: string;
  username: string;
  criadoEm: string;
}

export const Dashboard: React.FC = () => {
  const { user } = useAuth();
  const [data, setData] = useState<DashboardData | null>(null);
  const [pendentes, setPendentes] = useState<PendenteUser[]>([]);
  const [conversasApoio, setConversasApoio] = useState<any[]>([]);
  const [agrupamento, setAgrupamento] = useState<'dia' | 'semana' | 'mes'>('dia');
  const [dataInicio, setDataInicio] = useState('');
  const [dataFim, setDataFim] = useState('');

  const podeVerDashboard = user?.perfil === 'Administrador' || user?.perfil === 'Gestor';

  const carregarMetricas = async () => {
    if (!podeVerDashboard) return;
    const params: any = { agrupamento };
    if (dataInicio) params.dataInicio = dataInicio;
    if (dataFim) params.dataFim = dataFim;
    const res = await api.get('/dashboard', { params });
    setData(res.data);
  };

  useEffect(() => {
    carregarMetricas();
  }, [agrupamento, dataInicio, dataFim, user]);

  useEffect(() => {
    if (user?.perfil === 'Administrador') {
      api.get('/auth/pendentes').then((res) => setPendentes(res.data || []));
    }
  }, [user]);

  useEffect(() => {
    if (!podeVerDashboard) return;
    api
      .get('/chat/conversas')
      .then((res) => setConversasApoio((res.data || []).slice(0, 5)))
      .catch(() => setConversasApoio([]));
  }, [user, podeVerDashboard]);

  const aprovar = async (id: string) => {
    await api.patch(`/auth/pendentes/${id}`, { estado: 'ativo' });
    setPendentes((prev) => prev.filter((p) => p._id !== id));
    carregarMetricas();
  };

  if (!podeVerDashboard) {
    return (
      <BackofficeLayout title="Área de Colaborador" breadcrumb="Backoffice / Início">
        <div
          style={{
            backgroundColor: 'var(--bg-card)',
            border: '1px solid var(--border-color)',
            borderRadius: '12px',
            padding: '2rem',
            maxWidth: '680px',
          }}
        >
          <h2 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '0.5rem' }}>
            Bem-vindo, {user?.nome}!
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '1.25rem' }}>
            Com o perfil <strong>Utilizador</strong> pode criar e editar conteúdos, percursos, desafios e layouts em rascunho, bem como responder ao chat dos visitantes.
          </p>
          <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
            <Link
              to="/backoffice/conteudos"
              style={{ padding: '0.65rem 1.1rem', borderRadius: '8px', backgroundColor: '#4F46E5', color: '#FFFFFF', fontWeight: 700, fontSize: '0.86rem' }}
            >
              Gerir Conteúdos (Rascunho)
            </Link>
            <Link
              to="/backoffice/chat"
              style={{ padding: '0.65rem 1.1rem', borderRadius: '8px', backgroundColor: 'var(--bg-input)', border: '1px solid var(--border-color)', fontWeight: 700, fontSize: '0.86rem' }}
            >
              Chat de Apoio
            </Link>
          </div>
        </div>
      </BackofficeLayout>
    );
  }

  const maxValor = Math.max(1, ...(data?.serieTemporal.map((s) => Math.max(s.visitas, s.concluidos)) || [1]));

  return (
    <BackofficeLayout title="Dashboard Geral & Métricas do Museu" breadcrumb="Backoffice / Visão Geral">
      {/* 4 KPI Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
        <div style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '12px', padding: '1.25rem', boxShadow: 'var(--card-shadow)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.7rem', marginBottom: '0.6rem' }}>
            <div style={{ width: 38, height: 38, borderRadius: '50%', backgroundColor: '#EEF2FF', color: '#4F46E5', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Users size={18} />
            </div>
            <span style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', fontWeight: 600 }}>Visitas Iniciadas</span>
          </div>
          <div style={{ fontSize: '1.75rem', fontWeight: 800 }}>{data?.kpis.visitasIniciadas ?? 0}</div>
        </div>

        <div style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '12px', padding: '1.25rem', boxShadow: 'var(--card-shadow)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.7rem', marginBottom: '0.6rem' }}>
            <div style={{ width: 38, height: 38, borderRadius: '50%', backgroundColor: '#F0FDF4', color: '#16A34A', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <CheckCircle size={18} />
            </div>
            <span style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', fontWeight: 600 }}>Percursos Concluídos</span>
          </div>
          <div style={{ fontSize: '1.75rem', fontWeight: 800 }}>{data?.kpis.percursosConcluidos ?? 0}</div>
        </div>

        <div style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '12px', padding: '1.25rem', boxShadow: 'var(--card-shadow)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.7rem', marginBottom: '0.6rem' }}>
            <div style={{ width: 38, height: 38, borderRadius: '50%', backgroundColor: '#FEF3C7', color: '#D97706', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Star size={18} />
            </div>
            <span style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', fontWeight: 600 }}>Satisfação Média</span>
          </div>
          <div style={{ fontSize: '1.75rem', fontWeight: 800 }}>
            {data?.kpis.mediaSatisfacao ?? 0} <span style={{ fontSize: '1rem', color: 'var(--text-muted)' }}>/ 5.0</span>
          </div>
          <div style={{ fontSize: '0.74rem', color: 'var(--text-secondary)' }}>{data?.kpis.respostasSatisfacao ?? 0} respostas</div>
        </div>

        <div style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '12px', padding: '1.25rem', boxShadow: 'var(--card-shadow)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.7rem', marginBottom: '0.6rem' }}>
            <div style={{ width: 38, height: 38, borderRadius: '50%', backgroundColor: '#FDF2F8', color: '#DB2777', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <ShoppingBag size={18} />
            </div>
            <span style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', fontWeight: 600 }}>Encomendas da Loja</span>
          </div>
          <div style={{ fontSize: '1.75rem', fontWeight: 800 }}>{data?.kpis.totalEncomendas ?? 0}</div>
          <div style={{ fontSize: '0.74rem', color: '#DC2626', fontWeight: 700 }}>
            {data?.kpis.encomendasPendentes ?? 0} por entregar
          </div>
        </div>
      </div>

      {/* Gráfico Temporal */}
      <div style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '12px', padding: '1.4rem', marginBottom: '1.5rem', boxShadow: 'var(--card-shadow)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.25rem' }}>
          <div>
            <h2 style={{ fontSize: '1.08rem', fontWeight: 800 }}>Visitas Iniciadas &amp; Percursos Concluídos</h2>
            <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>Filtre por intervalo de datas e granularidade</p>
          </div>

          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
            <input
              type="date"
              value={dataInicio}
              onChange={(e) => setDataInicio(e.target.value)}
              style={{ padding: '0.35rem 0.6rem', borderRadius: '6px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-input)', color: 'var(--text-primary)', fontSize: '0.78rem' }}
            />
            <input
              type="date"
              value={dataFim}
              onChange={(e) => setDataFim(e.target.value)}
              style={{ padding: '0.35rem 0.6rem', borderRadius: '6px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-input)', color: 'var(--text-primary)', fontSize: '0.78rem' }}
            />

            <div style={{ display: 'flex', backgroundColor: 'var(--bg-input)', padding: '3px', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
              {(['dia', 'semana', 'mes'] as const).map((g) => (
                <button
                  key={g}
                  onClick={() => setAgrupamento(g)}
                  style={{
                    padding: '0.35rem 0.7rem',
                    borderRadius: '6px',
                    fontSize: '0.76rem',
                    fontWeight: agrupamento === g ? 700 : 500,
                    backgroundColor: agrupamento === g ? 'var(--bg-surface)' : 'transparent',
                    color: agrupamento === g ? '#4F46E5' : 'var(--text-secondary)',
                  }}
                >
                  {g === 'dia' ? 'Dia' : g === 'semana' ? 'Semana' : 'Mês'}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Gráfico SVG de Barras Agrupadas */}
        {!data?.serieTemporal?.length ? (
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', padding: '2rem 0', textAlign: 'center' }}>
            Sem registos de visitas no intervalo selecionado.
          </p>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <div style={{ display: 'flex', alignItems: 'flex-end', gap: '1.25rem', height: '190px', padding: '1rem 0.5rem 0 0.5rem', borderBottom: '1px solid var(--border-color)' }}>
              {data.serieTemporal.map((item) => (
                <div key={item.periodo} style={{ flex: 1, minWidth: '64px', display: 'flex', flexDirection: 'column', alignItems: 'center', height: '100%', justifyContent: 'flex-end' }}>
                  <div style={{ display: 'flex', alignItems: 'flex-end', gap: '4px', height: '140px' }}>
                    <div
                      title={`Visitas: ${item.visitas}`}
                      style={{
                        width: '18px',
                        height: `${Math.max(8, (item.visitas / maxValor) * 140)}px`,
                        backgroundColor: '#4F46E5',
                        borderRadius: '4px 4px 0 0',
                      }}
                    />
                    <div
                      title={`Percursos Concluídos: ${item.concluidos}`}
                      style={{
                        width: '18px',
                        height: `${Math.max(4, (item.concluidos / maxValor) * 140)}px`,
                        backgroundColor: '#10B981',
                        borderRadius: '4px 4px 0 0',
                      }}
                    />
                  </div>
                  <span style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', marginTop: '6px', whiteSpace: 'nowrap' }}>
                    {item.periodo}
                  </span>
                </div>
              ))}
            </div>
            <div style={{ display: 'flex', justifyContent: 'center', gap: '1.5rem', marginTop: '0.75rem', fontSize: '0.76rem', color: 'var(--text-secondary)' }}>
              <span>🟦 Visitas Iniciadas</span>
              <span>🟩 Percursos Concluídos</span>
            </div>
          </div>
        )}
      </div>

      {/* Parte Inferior: Pontos Populares & Aprovação Rápida Admin */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.25rem' }}>
        <div style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '12px', padding: '1.3rem' }}>
          <h3 style={{ fontSize: '1.02rem', fontWeight: 800, marginBottom: '0.9rem' }}>Pontos Mais Visitados</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
            {data?.pontosMaisVisitados.map((p, idx) => (
              <div key={p._id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.65rem', backgroundColor: 'var(--bg-input)', borderRadius: '8px' }}>
                <div>
                  <div style={{ fontSize: '0.86rem', fontWeight: 700 }}>{idx + 1}. {p.titulo}</div>
                  <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>{p.sala?.nome}</div>
                </div>
                <span style={{ fontWeight: 800, fontSize: '0.85rem' }}>{p.visitasContador}</span>
              </div>
            ))}
          </div>
        </div>

        <div style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '12px', padding: '1.3rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem', marginBottom: '0.9rem' }}>
            <h3 style={{ fontSize: '1.02rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
              <MessageSquare size={17} color="#4F46E5" /> Pedidos de Apoio
            </h3>
            <Link to="/backoffice/chat" style={{ fontSize: '0.74rem', color: '#4F46E5', fontWeight: 700 }}>
              Ver todos
            </Link>
          </div>

          {conversasApoio.length === 0 ? (
            <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>Não existem conversas de apoio.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
              {conversasApoio.map((c) => (
                <Link
                  key={c.sessaoId}
                  to={`/backoffice/chat?sessao=${c.sessaoId}`}
                  style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.6rem', padding: '0.65rem', borderRadius: '8px', backgroundColor: 'var(--bg-input)', border: '1px solid var(--border-color)' }}
                >
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                      {c.nomeVisitante || `Visitante ${c.codigoSessao}`}
                    </div>
                    <div style={{ fontSize: '0.68rem', color: 'var(--text-secondary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {[c.emailVisitante, c.codigoSessao].filter(Boolean).join(' • ')}
                    </div>
                    <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {c.ultimaMensagem}
                    </div>
                  </div>
                  <span style={{ fontSize: '0.68rem', fontWeight: 800, color: c.ultimoRemetente === 'visitante' ? '#DC2626' : '#059669', flexShrink: 0 }}>
                    {c.ultimoRemetente === 'visitante' ? 'Nova' : 'Abrir'}
                  </span>
                </Link>
              ))}
            </div>
          )}
        </div>

        {user?.perfil === 'Administrador' && (
          <div style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '12px', padding: '1.3rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.9rem' }}>
              <h3 style={{ fontSize: '1.02rem', fontWeight: 800 }}>Contas Pendentes de Aprovação</h3>
              <span style={{ backgroundColor: '#EF4444', color: '#FFFFFF', padding: '0.15rem 0.5rem', borderRadius: '10px', fontSize: '0.72rem', fontWeight: 800 }}>
                {pendentes.length}
              </span>
            </div>

            {pendentes.length === 0 ? (
              <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>Não existem pedidos pendentes.</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                {pendentes.map((u) => (
                  <div key={u._id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.75rem', backgroundColor: 'var(--bg-input)', borderRadius: '8px' }}>
                    <div>
                      <div style={{ fontSize: '0.86rem', fontWeight: 700 }}>{u.nome}</div>
                      <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>{u.email} • @{u.username}</div>
                    </div>
                    <button
                      onClick={() => aprovar(u._id)}
                      style={{ backgroundColor: '#10B981', color: '#FFFFFF', padding: '0.4rem 0.75rem', borderRadius: '6px', fontSize: '0.76rem', fontWeight: 700 }}
                    >
                      Aprovar
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </BackofficeLayout>
  );
};
