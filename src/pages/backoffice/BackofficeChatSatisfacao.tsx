import React, { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { BackofficeLayout } from '../../components/BackofficeLayout';
import { ArrowLeft, MessageSquare, Search, Send, UserRound } from 'lucide-react';

const formatarData = (data: string) => {
  if (!data) return '';
  return new Date(data).toLocaleString('pt-PT', {
    day: '2-digit',
    month: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
};

export const BackofficeChatSatisfacao: React.FC = () => {
  const { user } = useAuth();
  const podeVerSatisfacao = user?.perfil === 'Administrador' || user?.perfil === 'Gestor';
  const [searchParams] = useSearchParams();
  const sessaoParam = searchParams.get('sessao');

  const [conversas, setConversas] = useState<any[]>([]);
  const [sessaoAtiva, setSessaoAtiva] = useState('');
  const [mensagens, setMensagens] = useState<any[]>([]);
  const [resposta, setResposta] = useState('');
  const [buscaConversa, setBuscaConversa] = useState('');
  const fimMensagens = useRef<HTMLDivElement | null>(null);

  const [respostasSat, setRespostasSat] = useState<any[]>([]);
  const [mediaGlobal, setMediaGlobal] = useState(0);
  const [mediaClareza, setMediaClareza] = useState(0);
  const [satSearch, setSatSearch] = useState('');
  const [satRating, setSatRating] = useState('');
  const [satInicio, setSatInicio] = useState('');
  const [satFim, setSatFim] = useState('');

  const carregarConversas = async () => {
    const res = await api.get('/chat/conversas');
    setConversas(res.data || []);
  };

  const carregarMensagens = async (sid: string) => {
    if (!sid) return;
    const res = await api.get(`/chat/conversas/${sid}`);
    setMensagens(res.data || []);
  };

  useEffect(() => {
    carregarConversas();
    const timer = setInterval(() => {
      carregarConversas();
      if (sessaoAtiva) carregarMensagens(sessaoAtiva);
    }, 4000);
    return () => clearInterval(timer);
  }, [sessaoAtiva]);

  useEffect(() => {
    if (sessaoParam) setSessaoAtiva(sessaoParam);
  }, [sessaoParam]);

  useEffect(() => {
    if (sessaoAtiva) carregarMensagens(sessaoAtiva);
    else setMensagens([]);
  }, [sessaoAtiva]);

  useEffect(() => {
    fimMensagens.current?.scrollIntoView({ behavior: 'smooth' });
  }, [mensagens]);

  useEffect(() => {
    if (!podeVerSatisfacao) return;
    const params: any = {};
    if (satSearch.trim()) params.search = satSearch.trim();
    if (satRating) params.classificacao = satRating;
    if (satInicio) params.dataInicio = satInicio;
    if (satFim) params.dataFim = satFim;
    api.get('/satisfacao', { params }).then((res) => {
      setRespostasSat(res.data.dados || []);
      setMediaGlobal(res.data.mediaGlobal || 0);
      setMediaClareza(res.data.mediaClareza || 0);
    });
  }, [podeVerSatisfacao, satSearch, satRating, satInicio, satFim]);

  const enviarResposta = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sessaoAtiva || !resposta.trim()) return;
    const res = await api.post(`/chat/conversas/${sessaoAtiva}`, { conteudo: resposta });
    setMensagens((prev) => [...prev, res.data]);
    setResposta('');
    carregarConversas();
  };

  const conversaAtiva = conversas.find((c) => c.sessaoId === sessaoAtiva);
  const conversasFiltradas = conversas.filter((c) => {
    const termo = buscaConversa.trim().toLowerCase();
    if (!termo) return true;
    return (
      String(c.codigoSessao || '').toLowerCase().includes(termo) ||
      String(c.nomeVisitante || '').toLowerCase().includes(termo) ||
      String(c.emailVisitante || '').toLowerCase().includes(termo) ||
      String(c.ultimaMensagem || '').toLowerCase().includes(termo)
    );
  });

  return (
    <BackofficeLayout title="Apoio ao Cliente & Satisfação" breadcrumb="Backoffice / Comunicação">
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1.25rem', alignItems: 'stretch', marginBottom: '1.5rem' }}>
        <section
          style={{
            flex: '1 1 300px',
            minWidth: 0,
            height: '560px',
            backgroundColor: 'var(--bg-card)',
            border: '1px solid var(--border-color)',
            borderRadius: '12px',
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
          }}
        >
          <div style={{ padding: '0.95rem 1rem', backgroundColor: '#0F172A', color: '#FFFFFF' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem' }}>
              <span style={{ fontWeight: 800, fontSize: '0.92rem' }}>Pedidos de Apoio</span>
              <span style={{ backgroundColor: '#4F46E5', borderRadius: '10px', padding: '0.1rem 0.5rem', fontSize: '0.72rem', fontWeight: 800 }}>
                {conversas.length}
              </span>
            </div>
            <div style={{ fontSize: '0.7rem', color: '#94A3B8', marginTop: '2px' }}>
              Selecione um visitante para abrir a conversa
            </div>
          </div>

          <div style={{ padding: '0.65rem', borderBottom: '1px solid var(--border-color)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', backgroundColor: 'var(--bg-input)', borderRadius: '8px', padding: '0.4rem 0.6rem' }}>
              <Search size={14} color="var(--text-muted)" />
              <input
                value={buscaConversa}
                onChange={(e) => setBuscaConversa(e.target.value)}
                placeholder="Pesquisar visitante ou mensagem..."
                style={{ flex: 1, minWidth: 0, background: 'transparent', border: 'none', outline: 'none', color: 'var(--text-primary)', fontSize: '0.78rem' }}
              />
            </div>
          </div>

          <div style={{ flex: 1, overflowY: 'auto', padding: '0.6rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            {conversasFiltradas.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '2rem 1rem', color: 'var(--text-secondary)', fontSize: '0.82rem' }}>
                {conversas.length === 0 ? 'Ainda não existem pedidos de apoio.' : 'Sem resultados para a pesquisa.'}
              </div>
            ) : (
              conversasFiltradas.map((c) => {
                const ativa = c.sessaoId === sessaoAtiva;
                const nova = c.ultimoRemetente === 'visitante';
                return (
                  <button
                    key={c.sessaoId}
                    onClick={() => setSessaoAtiva(c.sessaoId)}
                    style={{
                      width: '100%',
                      textAlign: 'left',
                      padding: '0.7rem',
                      borderRadius: '10px',
                      border: ativa ? '2px solid #4F46E5' : '1px solid var(--border-color)',
                      backgroundColor: ativa ? 'var(--accent-light)' : 'var(--bg-input)',
                      display: 'flex',
                      gap: '0.6rem',
                      alignItems: 'flex-start',
                    }}
                  >
                    <div
                      style={{
                        width: '34px',
                        height: '34px',
                        borderRadius: '50%',
                        backgroundColor: ativa ? '#4F46E5' : '#CBD5E1',
                        color: ativa ? '#FFFFFF' : '#334155',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                      }}
                    >
                      <UserRound size={16} />
                    </div>
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.4rem' }}>
                        <span style={{ fontSize: '0.8rem', fontWeight: 800, color: 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {c.nomeVisitante || `Visitante ${c.codigoSessao}`}
                        </span>
                        {nova && (
                          <span style={{ backgroundColor: '#FEE2E2', color: '#DC2626', borderRadius: '8px', padding: '0.05rem 0.35rem', fontSize: '0.62rem', fontWeight: 800 }}>
                            NOVA
                          </span>
                        )}
                      </div>
                      <div
                        style={{
                          fontSize: '0.72rem',
                          color: 'var(--text-secondary)',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                          marginTop: '2px',
                        }}
                      >
                        {c.ultimaMensagem}
                      </div>
                      {(c.emailVisitante || c.codigoSessao) && (
                        <div style={{ fontSize: '0.66rem', color: 'var(--text-secondary)', marginTop: '2px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {c.emailVisitante || ''} {c.emailVisitante && c.codigoSessao ? '•' : ''} {c.codigoSessao || ''}
                        </div>
                      )}
                      <div style={{ fontSize: '0.64rem', color: 'var(--text-muted)', marginTop: '3px' }}>
                        {formatarData(c.ultimaData)} • {c.totalMensagens} mensagem(ns)
                      </div>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </section>

        <section
          style={{
            flex: '2 1 420px',
            minWidth: 0,
            height: '560px',
            backgroundColor: 'var(--bg-card)',
            border: '1px solid var(--border-color)',
            borderRadius: '12px',
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
          }}
        >
          {!sessaoAtiva ? (
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '2rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
              <div style={{ width: '64px', height: '64px', borderRadius: '50%', backgroundColor: 'var(--bg-input)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '0.9rem' }}>
                <MessageSquare size={28} color="#4F46E5" />
              </div>
              <h2 style={{ fontSize: '1rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '0.3rem' }}>
                Selecione um pedido de apoio
              </h2>
              <p style={{ fontSize: '0.82rem', maxWidth: '320px' }}>
                Escolha um visitante na lista da esquerda para ver e responder às mensagens.
              </p>
            </div>
          ) : (
            <>
              <div style={{ padding: '0.85rem 1rem', backgroundColor: '#0F172A', color: '#FFFFFF', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.75rem' }}>
                <div>
                  <div style={{ fontWeight: 800, fontSize: '0.92rem' }}>
                    {conversaAtiva?.nomeVisitante || `Visitante ${conversaAtiva?.codigoSessao || ''}`}
                  </div>
                  <div style={{ fontSize: '0.7rem', color: '#94A3B8' }}>
                    {[conversaAtiva?.emailVisitante, conversaAtiva?.codigoSessao ? `#${conversaAtiva.codigoSessao}` : ''].filter(Boolean).join(' • ')}
                  </div>
                  <div style={{ fontSize: '0.7rem', color: '#94A3B8' }}>
                    {conversaAtiva?.totalMensagens || mensagens.length} mensagem(ns) nesta conversa
                  </div>
                </div>
                <button
                  onClick={() => setSessaoAtiva('')}
                  style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', backgroundColor: '#1E293B', color: '#E2E8F0', padding: '0.4rem 0.65rem', borderRadius: '7px', fontSize: '0.72rem', fontWeight: 700 }}
                >
                  <ArrowLeft size={13} /> Lista
                </button>
              </div>

              <div style={{ flex: 1, overflowY: 'auto', padding: '1rem', display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                {mensagens.length === 0 ? (
                  <p style={{ textAlign: 'center', color: 'var(--text-secondary)', fontSize: '0.82rem', marginTop: '1.5rem' }}>
                    Sem mensagens nesta conversa.
                  </p>
                ) : (
                  mensagens.map((m) => {
                    const equipa = m.remetenteTipo === 'equipa';
                    return (
                      <div
                        key={m._id}
                        style={{
                          alignSelf: equipa ? 'flex-end' : 'flex-start',
                          maxWidth: '82%',
                          backgroundColor: equipa ? '#4F46E5' : 'var(--bg-input)',
                          color: equipa ? '#FFFFFF' : 'var(--text-primary)',
                          padding: '0.65rem 0.9rem',
                          borderRadius: '12px',
                          fontSize: '0.84rem',
                        }}
                      >
                        <div style={{ fontSize: '0.68rem', opacity: 0.75, marginBottom: '2px' }}>{m.remetenteNome}</div>
                        <div>{m.conteudo}</div>
                        <div style={{ fontSize: '0.62rem', opacity: 0.7, marginTop: '3px', textAlign: 'right' }}>
                          {formatarData(m.criadoEm)}
                        </div>
                      </div>
                    );
                  })
                )}
                <div ref={fimMensagens} />
              </div>

              <form onSubmit={enviarResposta} style={{ padding: '0.75rem', borderTop: '1px solid var(--border-color)', display: 'flex', gap: '0.5rem' }}>
                <input
                  placeholder="Escrever resposta ao visitante..."
                  value={resposta}
                  onChange={(e) => setResposta(e.target.value)}
                  style={{ flex: 1, minWidth: 0, padding: '0.6rem 0.8rem', borderRadius: '8px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-input)', color: 'var(--text-primary)' }}
                />
                <button type="submit" style={{ backgroundColor: '#4F46E5', color: '#FFFFFF', padding: '0 0.9rem', borderRadius: '8px', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                  <Send size={15} /> Enviar
                </button>
              </form>
            </>
          )}
        </section>
      </div>

      {podeVerSatisfacao && (
        <div style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '12px', padding: '1.25rem' }}>
          <h2 style={{ fontSize: '1.05rem', fontWeight: 800, marginBottom: '0.75rem' }}>Respostas de Satisfação</h2>

          <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
            <div style={{ flex: '1 1 130px', padding: '0.85rem', borderRadius: '8px', backgroundColor: 'var(--bg-input)', textAlign: 'center' }}>
              <div style={{ fontSize: '1.6rem', fontWeight: 800 }}>{mediaGlobal}</div>
              <div style={{ fontSize: '0.72rem', color: '#D97706' }}>★★★★★ Global</div>
            </div>
            <div style={{ flex: '1 1 130px', padding: '0.85rem', borderRadius: '8px', backgroundColor: 'var(--bg-input)', textAlign: 'center' }}>
              <div style={{ fontSize: '1.6rem', fontWeight: 800 }}>{mediaClareza}</div>
              <div style={{ fontSize: '0.72rem', color: '#D97706' }}>★★★★★ Clareza</div>
            </div>
            <div style={{ flex: '2 1 320px', display: 'flex', gap: '0.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
              <input
                placeholder="Pesquisar comentários..."
                value={satSearch}
                onChange={(e) => setSatSearch(e.target.value)}
                style={{ flex: 1, minWidth: '140px', padding: '0.45rem 0.7rem', borderRadius: '6px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-input)', color: 'var(--text-primary)', fontSize: '0.8rem' }}
              />
              <select value={satRating} onChange={(e) => setSatRating(e.target.value)} style={{ padding: '0.45rem', borderRadius: '6px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-input)', color: 'var(--text-primary)', fontSize: '0.8rem' }}>
                <option value="">Todas as notas</option>
                {[5, 4, 3, 2, 1].map((n) => (
                  <option key={n} value={n}>{n} estrelas</option>
                ))}
              </select>
              <input type="date" value={satInicio} onChange={(e) => setSatInicio(e.target.value)} style={{ padding: '0.4rem', borderRadius: '6px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-input)', color: 'var(--text-primary)', fontSize: '0.76rem' }} />
              <input type="date" value={satFim} onChange={(e) => setSatFim(e.target.value)} style={{ padding: '0.4rem', borderRadius: '6px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-input)', color: 'var(--text-primary)', fontSize: '0.76rem' }} />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '0.65rem' }}>
            {respostasSat.map((r) => (
              <div key={r._id} style={{ padding: '0.85rem', borderRadius: '8px', backgroundColor: 'var(--bg-input)', border: '1px solid var(--border-color)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.76rem', marginBottom: '0.3rem', gap: '0.5rem' }}>
                  <span style={{ color: '#D97706', fontWeight: 700 }}>{'★'.repeat(r.classificacaoGlobal)} ({r.classificacaoGlobal}/5)</span>
                  <span style={{ color: 'var(--text-secondary)' }}>Clareza: {r.clarezaConteudos}/5 • {new Date(r.dataResposta).toLocaleDateString('pt-PT')}</span>
                </div>
                <p style={{ fontSize: '0.82rem' }}>{r.comentario || <em>Sem comentário</em>}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </BackofficeLayout>
  );
};
