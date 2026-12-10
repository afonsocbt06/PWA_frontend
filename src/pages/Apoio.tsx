import React, { useEffect, useState } from 'react';
import { api } from '../services/api';
import { Send, Star, CheckCircle } from 'lucide-react';

interface ChatMessage {
  _id: string;
  remetenteTipo: 'visitante' | 'equipa';
  remetenteNome: string;
  conteudo: string;
  criadoEm: string;
}

export const Apoio: React.FC = () => {
  const [tab, setTab] = useState<'chat' | 'avaliar'>('chat');
  const [mensagens, setMensagens] = useState<ChatMessage[]>([]);
  const [texto, setTexto] = useState('');

  const [classificacaoGlobal, setClassificacaoGlobal] = useState(5);
  const [clarezaConteudos, setClarezaConteudos] = useState(5);
  const [comentario, setComentario] = useState('');
  const [jaSubmetida, setJaSubmetida] = useState(false);
  const [msgSatisfacao, setMsgSatisfacao] = useState<string | null>(null);

  const carregarChat = async () => {
    try {
      const res = await api.get('/chat/visitante');
      setMensagens(res.data || []);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    carregarChat();
    const interval = setInterval(carregarChat, 4000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    api
      .get('/satisfacao/minha')
      .then((res) => {
        if (res.data.submetida) {
          setJaSubmetida(true);
          setClassificacaoGlobal(res.data.resposta.classificacaoGlobal);
          setClarezaConteudos(res.data.resposta.clarezaConteudos);
          setComentario(res.data.resposta.comentario || '');
        }
      })
      .catch(() => {});
  }, []);

  const enviarMensagem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!texto.trim()) return;
    const res = await api.post('/chat/visitante', { conteudo: texto });
    setMensagens((prev) => [...prev, res.data]);
    setTexto('');
  };

  const submeterAvaliacao = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsgSatisfacao(null);
    try {
      await api.post('/satisfacao', { classificacaoGlobal, clarezaConteudos, comentario });
      setJaSubmetida(true);
      setMsgSatisfacao('Obrigado! A sua resposta foi registada com sucesso.');
    } catch (err: any) {
      setMsgSatisfacao(err.response?.data?.mensagem || 'Não foi possível submeter a avaliação.');
    }
  };

  const renderEstrelas = (valor: number, setValor: (n: number) => void, disabled: boolean) => (
    <div style={{ display: 'flex', gap: '0.4rem', margin: '0.4rem 0' }}>
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          disabled={disabled}
          onClick={() => setValor(n)}
          style={{ background: 'none', padding: '2px' }}
        >
          <Star size={26} fill={n <= valor ? '#D97706' : 'none'} color={n <= valor ? '#D97706' : '#CBD5E1'} />
        </button>
      ))}
    </div>
  );

  return (
    <div style={{ maxWidth: '680px', margin: '0 auto', padding: '1.25rem 1rem' }}>
      {/* Segmented Control */}
      <div style={{ display: 'flex', backgroundColor: 'var(--bg-input)', padding: '4px', borderRadius: '10px', marginBottom: '1.25rem' }}>
        <button
          onClick={() => setTab('chat')}
          style={{
            flex: 1,
            padding: '0.6rem',
            borderRadius: '8px',
            fontSize: '0.86rem',
            fontWeight: 700,
            backgroundColor: tab === 'chat' ? 'var(--bg-surface)' : 'transparent',
            color: tab === 'chat' ? 'var(--text-primary)' : 'var(--text-secondary)',
            boxShadow: tab === 'chat' ? 'var(--card-shadow)' : 'none',
          }}
        >
          Chat com a Equipa
        </button>
        <button
          onClick={() => setTab('avaliar')}
          style={{
            flex: 1,
            padding: '0.6rem',
            borderRadius: '8px',
            fontSize: '0.86rem',
            fontWeight: 700,
            backgroundColor: tab === 'avaliar' ? 'var(--bg-surface)' : 'transparent',
            color: tab === 'avaliar' ? 'var(--text-primary)' : 'var(--text-secondary)',
            boxShadow: tab === 'avaliar' ? 'var(--card-shadow)' : 'none',
          }}
        >
          Avaliar a Visita
        </button>
      </div>

      {tab === 'chat' ? (
        <div
          style={{
            backgroundColor: 'var(--bg-card)',
            border: '1px solid var(--border-color)',
            borderRadius: '14px',
            display: 'flex',
            flexDirection: 'column',
            height: '68vh',
            minHeight: '420px',
            boxShadow: 'var(--card-shadow)',
          }}
        >
          <div style={{ padding: '0.9rem 1.1rem', borderBottom: '1px solid var(--border-color)', fontWeight: 800, fontSize: '0.95rem' }}>
            🏛️ Apoio ao Visitante em Tempo Real
          </div>

          <div style={{ flex: 1, overflowY: 'auto', padding: '1rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {mensagens.length === 0 ? (
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.84rem', textAlign: 'center', marginTop: '2rem' }}>
                Tem alguma dúvida sobre as salas, percursos ou loja? Envie uma mensagem à nossa equipa.
              </p>
            ) : (
              mensagens.map((m) => {
                const isVisitante = m.remetenteTipo === 'visitante';
                return (
                  <div
                    key={m._id}
                    style={{
                      alignSelf: isVisitante ? 'flex-end' : 'flex-start',
                      maxWidth: '80%',
                      backgroundColor: isVisitante ? '#4F46E5' : 'var(--bg-input)',
                      color: isVisitante ? '#FFFFFF' : 'var(--text-primary)',
                      padding: '0.7rem 0.95rem',
                      borderRadius: '14px',
                      fontSize: '0.86rem',
                    }}
                  >
                    {!isVisitante && (
                      <div style={{ fontSize: '0.7rem', fontWeight: 700, color: '#4F46E5', marginBottom: '2px' }}>
                        {m.remetenteNome}
                      </div>
                    )}
                    <div>{m.conteudo}</div>
                    <div style={{ fontSize: '0.65rem', opacity: 0.7, marginTop: '4px', textAlign: 'right' }}>
                      {new Date(m.criadoEm).toLocaleTimeString('pt-PT', { hour: '2-digit', minute: '2-digit' })}
                    </div>
                  </div>
                );
              })
            )}
          </div>

          <form
            onSubmit={enviarMensagem}
            style={{
              padding: '0.85rem',
              borderTop: '1px solid var(--border-color)',
              display: 'flex',
              gap: '0.5rem',
            }}
          >
            <input
              type="text"
              value={texto}
              onChange={(e) => setTexto(e.target.value)}
              placeholder="Escreva a sua mensagem..."
              style={{
                flex: 1,
                padding: '0.65rem 0.9rem',
                borderRadius: '20px',
                border: '1px solid var(--border-color)',
                backgroundColor: 'var(--bg-input)',
                color: 'var(--text-primary)',
                outline: 'none',
              }}
            />
            <button
              type="submit"
              style={{
                width: '40px',
                height: '40px',
                borderRadius: '50%',
                backgroundColor: '#4F46E5',
                color: '#FFFFFF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Send size={16} />
            </button>
          </form>
        </div>
      ) : (
        <div
          style={{
            backgroundColor: 'var(--bg-card)',
            border: '1px solid var(--border-color)',
            borderRadius: '14px',
            padding: '1.5rem',
            boxShadow: 'var(--card-shadow)',
          }}
        >
          <h2 style={{ fontSize: '1.15rem', fontWeight: 800, marginBottom: '0.3rem' }}>
            Formulário Oficial de Satisfação
          </h2>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '1.25rem' }}>
            A sua opinião ajuda-nos a melhorar a experiência de visita (1 resposta por sessão).
          </p>

          {msgSatisfacao && (
            <div style={{ padding: '0.75rem', borderRadius: '8px', backgroundColor: '#ECFDF5', color: '#065F46', fontSize: '0.84rem', fontWeight: 700, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
              <CheckCircle size={17} /> {msgSatisfacao}
            </div>
          )}

          <form onSubmit={submeterAvaliacao} style={{ display: 'flex', flexDirection: 'column', gap: '1.15rem' }}>
            <div>
              <label style={{ fontSize: '0.85rem', fontWeight: 700 }}>
                1. Classificação Global do Museu ({classificacaoGlobal}/5)
              </label>
              {renderEstrelas(classificacaoGlobal, setClassificacaoGlobal, jaSubmetida)}
            </div>

            <div>
              <label style={{ fontSize: '0.85rem', fontWeight: 700 }}>
                2. Clareza dos Conteúdos ({clarezaConteudos}/5)
              </label>
              {renderEstrelas(clarezaConteudos, setClarezaConteudos, jaSubmetida)}
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 700, marginBottom: '0.35rem' }}>
                3. Comentário (Opcional)
              </label>
              <textarea
                rows={3}
                disabled={jaSubmetida}
                value={comentario}
                onChange={(e) => setComentario(e.target.value)}
                placeholder="Partilhe a sua experiência..."
                style={{
                  width: '100%',
                  padding: '0.7rem',
                  borderRadius: '8px',
                  border: '1px solid var(--border-color)',
                  backgroundColor: 'var(--bg-input)',
                  color: 'var(--text-primary)',
                }}
              />
            </div>

            {!jaSubmetida ? (
              <button
                type="submit"
                style={{
                  padding: '0.8rem',
                  borderRadius: '8px',
                  backgroundColor: '#4F46E5',
                  color: '#FFFFFF',
                  fontWeight: 700,
                }}
              >
                Submeter Avaliação
              </button>
            ) : (
              <div style={{ fontSize: '0.82rem', color: '#059669', fontWeight: 700 }}>
                ✓ Avaliação já submetida nesta sessão. Obrigado!
              </div>
            )}
          </form>
        </div>
      )}
    </div>
  );
};
