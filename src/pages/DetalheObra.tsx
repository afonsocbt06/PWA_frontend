import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { api, resolveMediaUrl } from '../services/api';
import { useVisitor } from '../context/VisitorContext';
import { ArrowLeft, Check, Play, Pause, FileText, Download, Award, Volume2, Video, AlertTriangle } from 'lucide-react';

interface PontoDetalhe {
  _id: string;
  titulo: string;
  autor: string;
  categoria: string;
  descricao: string;
  imagemUrl: string;
  galeria: string[];
  documentosPdf: { nome: string; url: string }[];
  videoUrl?: string;
  audioUrl?: string;
  codigoQR: string;
  sala?: { _id: string; nome: string; piso: string };
  layoutConfig?: {
    modelo: 'destaque' | 'lado_a_lado';
    ordemSeccoes: string[];
    seccoesAtivas: {
      galeria: boolean;
      video: boolean;
      documentos: boolean;
      desafio: boolean;
    };
  };
  desafio?: {
    _id: string;
    pergunta: string;
    opcoes: string[];
    pontuacao: number;
  } | null;
}

export const DetalheObra: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const { resumo, recarregarResumo } = useVisitor();

  const [ponto, setPonto] = useState<PontoDetalhe | null>(null);
  const [loading, setLoading] = useState(true);
  const [erro, setErro] = useState<string | null>(null);
  const [audioTocando, setAudioTocando] = useState(false);

  const [opcaoSelecionada, setOpcaoSelecionada] = useState<number | null>(null);
  const [resultadoQuiz, setResultadoQuiz] = useState<{
    correta: boolean;
    pontosGanhos: number;
    mensagem: string;
    novasDistincoes?: { titulo: string }[];
  } | null>(null);
  const [avisoDistincao, setAvisoDistincao] = useState<string | null>(null);

  useEffect(() => {
    const carregar = async () => {
      setLoading(true);
      setErro(null);
      try {
        const res = await api.get(`/pontos/${id}`);
        setPonto(res.data);
      } catch (err: any) {
        setErro(err.response?.data?.mensagem || 'Não foi possível carregar esta obra.');
      } finally {
        setLoading(false);
      }
    };
    if (id) carregar();
  }, [id]);

  if (loading) {
    return <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-secondary)' }}>A carregar obra...</div>;
  }

  if (erro || !ponto) {
    return (
      <div style={{ maxWidth: '520px', margin: '3rem auto', padding: '2rem', textAlign: 'center' }}>
        <p style={{ color: '#DC2626', fontWeight: 700, marginBottom: '1rem' }}>{erro || 'Obra não encontrada.'}</p>
        <button
          onClick={() => navigate('/')}
          style={{ padding: '0.65rem 1.25rem', borderRadius: '8px', backgroundColor: '#4F46E5', color: '#FFFFFF', fontWeight: 700 }}
        >
          Voltar ao Guia
        </button>
      </div>
    );
  }

  const jaVisitado = !!resumo?.pontosVisitados?.some((v) => v.pontoId === ponto._id);
  const respostaAnterior = ponto.desafio
    ? resumo?.desafiosRespondidos?.find((d) => d.desafioId === ponto.desafio!._id)
    : undefined;

  const marcarVisitado = async () => {
    try {
      const res = await api.post(`/visita/pontos/${ponto._id}/visitar`);
      if (res.data.novasDistincoes?.length > 0) {
        setAvisoDistincao(`Parabéns! Conquistou a distinção virtual: ${res.data.novasDistincoes[0].titulo}`);
      }
      await recarregarResumo();
    } catch {
      // ignore
    }
  };

  const submeterDesafio = async () => {
    if (!ponto.desafio || opcaoSelecionada === null) return;
    try {
      const res = await api.post(`/visita/desafios/${ponto.desafio._id}/responder`, {
        respostaEscolhida: opcaoSelecionada,
      });
      setResultadoQuiz({
        correta: res.data.correta,
        pontosGanhos: res.data.pontosGanhos,
        mensagem: res.data.mensagem,
        novasDistincoes: res.data.novasDistincoes,
      });
      if (res.data.novasDistincoes?.length > 0) {
        setAvisoDistincao(`Parabéns! Conquistou a distinção virtual: ${res.data.novasDistincoes[0].titulo}`);
      }
      await recarregarResumo();
    } catch (err: any) {
      setResultadoQuiz({
        correta: false,
        pontosGanhos: 0,
        mensagem: err.response?.data?.mensagem || 'Erro ao submeter resposta.',
      });
    }
  };

  const layout = ponto.layoutConfig || {
    modelo: 'destaque',
    ordemSeccoes: ['descricao', 'galeria', 'video', 'documentos', 'desafio'],
    seccoesAtivas: { galeria: true, video: true, documentos: true, desafio: true },
  };

  const renderSecao = (chave: string) => {
    if (chave === 'descricao') {
      return (
        <div key="descricao" style={{ marginBottom: '1.4rem' }}>
          <h3 style={{ fontSize: '0.98rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '0.45rem' }}>
            Contexto &amp; Descrição
          </h3>
          <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.65 }}>
            {ponto.descricao}
          </p>
        </div>
      );
    }

    if (chave === 'galeria' && layout.seccoesAtivas.galeria && ponto.galeria?.length > 0) {
      return (
        <div key="galeria" style={{ marginBottom: '1.4rem' }}>
          <h3 style={{ fontSize: '0.95rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '0.6rem' }}>
            Galeria de Detalhes
          </h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: '0.65rem' }}>
            {ponto.galeria.map((img, i) => (
              <img
                key={i}
                src={resolveMediaUrl(img)}
                alt={`${ponto.titulo} ${i + 1}`}
                style={{ width: '100%', height: '110px', objectFit: 'cover', borderRadius: '8px', border: '1px solid var(--border-color)' }}
              />
            ))}
          </div>
        </div>
      );
    }

    if (chave === 'video' && layout.seccoesAtivas.video && ponto.videoUrl) {
      return (
        <div
          key="video"
          style={{
            backgroundColor: 'var(--bg-card)',
            border: '1px solid var(--border-color)',
            borderRadius: '10px',
            padding: '0.9rem 1rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '1.4rem',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.7rem' }}>
            <Video size={20} color="#4F46E5" />
            <div>
              <div style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-primary)' }}>Vídeo Explicativo</div>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>Conteúdo multimédia associado</div>
            </div>
          </div>
          <a
            href={ponto.videoUrl}
            target="_blank"
            rel="noreferrer"
            style={{
              backgroundColor: '#4F46E5',
              color: '#FFFFFF',
              padding: '0.45rem 0.85rem',
              borderRadius: '6px',
              fontSize: '0.78rem',
              fontWeight: 700,
            }}
          >
            Ver Vídeo
          </a>
        </div>
      );
    }

    if (chave === 'documentos' && layout.seccoesAtivas.documentos && ponto.documentosPdf?.length > 0) {
      return (
        <div key="documentos" style={{ marginBottom: '1.4rem', display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
          {ponto.documentosPdf.map((doc, idx) => (
            <div
              key={idx}
              style={{
                backgroundColor: 'var(--bg-card)',
                border: '1px solid var(--border-color)',
                borderRadius: '10px',
                padding: '0.85rem 1rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <div style={{ width: '32px', height: '32px', borderRadius: '6px', backgroundColor: '#FEE2E2', color: '#DC2626', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <FileText size={17} />
                </div>
                <span style={{ fontSize: '0.84rem', fontWeight: 700, color: 'var(--text-primary)' }}>{doc.nome}</span>
              </div>
              <a
                href={resolveMediaUrl(doc.url)}
                target="_blank"
                rel="noreferrer"
                style={{
                  backgroundColor: 'var(--bg-input)',
                  border: '1px solid var(--border-color)',
                  borderRadius: '6px',
                  padding: '0.4rem 0.65rem',
                  color: 'var(--text-primary)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.3rem',
                  fontSize: '0.75rem',
                  fontWeight: 700,
                }}
              >
                <Download size={14} /> PDF
              </a>
            </div>
          ))}
        </div>
      );
    }

    if (chave === 'desafio' && layout.seccoesAtivas.desafio && ponto.desafio) {
      const letras = ['A', 'B', 'C', 'D'];
      const jaRespondido = !!respostaAnterior || !!resultadoQuiz;
      return (
        <div
          key="desafio"
          style={{
            backgroundColor: 'var(--bg-card)',
            border: '1.5px solid #F59E0B',
            borderRadius: '14px',
            padding: '1.25rem',
            marginBottom: '1.5rem',
            boxShadow: 'var(--card-shadow)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.6rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', color: '#D97706', fontWeight: 800, fontSize: '0.92rem' }}>
              <Award size={18} />
              <span>Desafio da Obra (+{ponto.desafio.pontuacao} XP)</span>
            </div>
            <span style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-secondary)' }}>
              Total: {resumo?.pontuacaoTotal ?? 0} XP
            </span>
          </div>

          <p style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.75rem' }}>
            {ponto.desafio.pergunta}
          </p>

          {!jaRespondido && (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.45rem',
                backgroundColor: '#FFFBEB',
                color: '#92400E',
                padding: '0.5rem 0.75rem',
                borderRadius: '8px',
                fontSize: '0.75rem',
                fontWeight: 600,
                marginBottom: '0.85rem',
              }}
            >
              <AlertTriangle size={14} />
              <span>Apenas a 1.ª resposta submetida conta para a pontuação.</span>
            </div>
          )}

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem', marginBottom: '0.9rem' }}>
            {ponto.desafio.opcoes.map((opc, idx) => {
              const escolhida =
                respostaAnterior?.respostaEscolhida === idx || (!respostaAnterior && opcaoSelecionada === idx);
              return (
                <button
                  key={idx}
                  disabled={jaRespondido}
                  onClick={() => setOpcaoSelecionada(idx)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.75rem',
                    padding: '0.75rem',
                    borderRadius: '10px',
                    border: escolhida ? '2px solid #4F46E5' : '1px solid var(--border-color)',
                    backgroundColor: escolhida ? 'var(--accent-light)' : 'var(--bg-input)',
                    color: 'var(--text-primary)',
                    textAlign: 'left',
                    fontSize: '0.86rem',
                    fontWeight: escolhida ? 700 : 500,
                    opacity: jaRespondido && !escolhida ? 0.75 : 1,
                  }}
                >
                  <span
                    style={{
                      width: '26px',
                      height: '26px',
                      borderRadius: '50%',
                      backgroundColor: escolhida ? '#4F46E5' : 'var(--bg-surface)',
                      color: escolhida ? '#FFFFFF' : 'var(--text-secondary)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '0.75rem',
                      fontWeight: 800,
                      flexShrink: 0,
                    }}
                  >
                    {letras[idx]}
                  </span>
                  <span>{opc}</span>
                </button>
              );
            })}
          </div>

          {!jaRespondido ? (
            <button
              onClick={submeterDesafio}
              disabled={opcaoSelecionada === null}
              style={{
                width: '100%',
                padding: '0.75rem',
                borderRadius: '8px',
                backgroundColor: opcaoSelecionada === null ? '#CBD5E1' : '#D97706',
                color: '#FFFFFF',
                fontWeight: 700,
                fontSize: '0.88rem',
              }}
            >
              Submeter Resposta
            </button>
          ) : (
            <div
              style={{
                padding: '0.75rem',
                borderRadius: '8px',
                backgroundColor:
                  (respostaAnterior?.correta ?? resultadoQuiz?.correta) ? '#ECFDF5' : '#FEF2F2',
                color:
                  (respostaAnterior?.correta ?? resultadoQuiz?.correta) ? '#065F46' : '#991B1B',
                fontSize: '0.82rem',
                fontWeight: 700,
              }}
            >
              {resultadoQuiz?.mensagem ||
                (respostaAnterior?.correta
                  ? `Desafio concluído! Ganhou ${respostaAnterior.pontosGanhos} XP.`
                  : 'Desafio já respondido nesta sessão.')}
            </div>
          )}
        </div>
      );
    }

    return null;
  };

  return (
    <div style={{ maxWidth: '820px', margin: '0 auto', padding: '1rem', minHeight: '100vh' }}>
      {/* Barra de Topo */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem' }}>
        <button
          onClick={() => navigate(-1)}
          style={{
            width: '38px',
            height: '38px',
            borderRadius: '50%',
            backgroundColor: 'var(--bg-card)',
            border: '1px solid var(--border-color)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'var(--text-primary)',
          }}
        >
          <ArrowLeft size={18} />
        </button>

        <span
          style={{
            fontSize: '0.76rem',
            fontWeight: 700,
            backgroundColor: 'var(--bg-input)',
            border: '1px solid var(--border-color)',
            padding: '0.35rem 0.75rem',
            borderRadius: '16px',
            color: 'var(--text-secondary)',
          }}
        >
          {ponto.sala?.nome || 'Acervo'}
        </span>

        <span style={{ fontSize: '0.72rem', fontWeight: 700, color: '#4F46E5' }}>{ponto.codigoQR}</span>
      </div>

      {avisoDistincao && (
        <div
          style={{
            backgroundColor: '#FEF3C7',
            border: '1.5px solid #F59E0B',
            color: '#92400E',
            padding: '0.85rem 1rem',
            borderRadius: '10px',
            fontWeight: 700,
            fontSize: '0.85rem',
            marginBottom: '1rem',
          }}
        >
          🎖️ {avisoDistincao}
        </div>
      )}

      {/* Bloco Principal adaptável ao Modelo de Layout (Destaque vs Lado a Lado) */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns:
            layout.modelo === 'lado_a_lado' ? 'repeat(auto-fit, minmax(280px, 1fr))' : '1fr',
          gap: '1.5rem',
          alignItems: 'start',
          marginBottom: '1.5rem',
        }}
      >
        <div
          style={{
            position: 'relative',
            borderRadius: '16px',
            overflow: 'hidden',
            boxShadow: 'var(--card-shadow)',
            backgroundColor: '#1E293B',
            height: layout.modelo === 'destaque' ? '260px' : '240px',
          }}
        >
          {ponto.imagemUrl ? (
            <img
              src={resolveMediaUrl(ponto.imagemUrl)}
              alt={ponto.titulo}
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
          ) : (
            <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#94A3B8' }}>
              Sem imagem
            </div>
          )}
          <div
            style={{
              position: 'absolute',
              bottom: '12px',
              left: '12px',
              backgroundColor: 'rgba(15, 23, 42, 0.85)',
              padding: '0.3rem 0.65rem',
              borderRadius: '6px',
              fontSize: '0.72rem',
              fontWeight: 700,
              color: '#FFFFFF',
            }}
          >
            {ponto.categoria}
          </div>
        </div>

        <div>
          <h1 style={{ fontSize: '1.45rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '0.3rem' }}>
            {ponto.titulo}
          </h1>
          <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', fontWeight: 500, marginBottom: '1rem' }}>
            {ponto.autor}
          </p>

          <button
            onClick={marcarVisitado}
            style={{
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.6rem',
              padding: '0.85rem',
              borderRadius: '10px',
              backgroundColor: jaVisitado ? '#ECFDF5' : '#EEF2FF',
              border: `1.5px solid ${jaVisitado ? '#10B981' : '#4F46E5'}`,
              color: jaVisitado ? '#065F46' : '#4F46E5',
              fontSize: '0.9rem',
              fontWeight: 700,
              marginBottom: '1rem',
            }}
          >
            <Check size={18} strokeWidth={jaVisitado ? 3 : 2} />
            <span>{jaVisitado ? 'Ponto Marcado como Visitado ✓' : 'Marcar Obra como Visitada'}</span>
          </button>

          {ponto.audioUrl && (
            <div
              style={{
                backgroundColor: 'var(--bg-card)',
                border: '1px solid var(--border-color)',
                borderRadius: '12px',
                padding: '0.85rem 1rem',
                display: 'flex',
                alignItems: 'center',
                gap: '0.85rem',
              }}
            >
              <button
                onClick={() => setAudioTocando(!audioTocando)}
                style={{
                  width: '40px',
                  height: '40px',
                  borderRadius: '50%',
                  backgroundColor: '#4F46E5',
                  color: '#FFFFFF',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                {audioTocando ? <Pause size={17} /> : <Play size={17} style={{ marginLeft: '2px' }} />}
              </button>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.84rem', fontWeight: 700 }}>
                  <Volume2 size={14} color="#4F46E5" />
                  <span>Guia Áudio Oficial</span>
                </div>
                <span style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>
                  {audioTocando ? 'A reproduzir narração...' : 'Toque para ouvir'}
                </span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Secções ordenadas conforme configuração do Layout */}
      <div>{layout.ordemSeccoes.map((sec) => renderSecao(sec))}</div>
    </div>
  );
};
