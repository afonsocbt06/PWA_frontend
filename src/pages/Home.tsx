import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api, resolveMediaUrl } from '../services/api';
import { useVisitor } from '../context/VisitorContext';
import { Compass, QrCode, ChevronRight, Search, Clock, MapPin, Award } from 'lucide-react';

interface MuseuData {
  nome: string;
  descricao: string;
  horario: string;
  contactos: { email: string; telefone: string; morada: string };
  imagemUrl: string;
}

interface SalaItem {
  _id: string;
  nome: string;
  piso: string;
  descricao: string;
  totalPontos: number;
}

interface PercursoItem {
  _id: string;
  nome: string;
  descricao: string;
  duracaoEstimada: number;
  pontos: any[];
}

interface PontoItem {
  _id: string;
  titulo: string;
  autor: string;
  categoria: string;
  imagemUrl: string;
  codigoQR: string;
  sala?: { _id: string; nome: string; piso: string };
}

export const Home: React.FC = () => {
  const navigate = useNavigate();
  const { resumo } = useVisitor();

  const [museu, setMuseu] = useState<MuseuData | null>(null);
  const [salas, setSalas] = useState<SalaItem[]>([]);
  const [percursos, setPercursos] = useState<PercursoItem[]>([]);
  const [pontos, setPontos] = useState<PontoItem[]>([]);
  const [salaSelecionada, setSalaSelecionada] = useState<string>('');
  const [pesquisa, setPesquisa] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const carregarGuia = async () => {
      try {
        const [mRes, sRes, pRes] = await Promise.all([
          api.get('/museu'),
          api.get('/salas'),
          api.get('/percursos'),
        ]);
        setMuseu(mRes.data);
        setSalas(sRes.data.dados || []);
        setPercursos(pRes.data.dados || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    carregarGuia();
  }, []);

  useEffect(() => {
    const carregarPontos = async () => {
      try {
        const params: any = { limit: 12 };
        if (salaSelecionada) params.sala = salaSelecionada;
        if (pesquisa.trim()) params.search = pesquisa.trim();
        const res = await api.get('/pontos', { params });
        setPontos(res.data.dados || []);
      } catch {
        // ignore
      }
    };
    carregarPontos();
  }, [salaSelecionada, pesquisa]);

  const badgeColors = [
    { bg: '#FEF3C7', text: '#D97706' },
    { bg: '#EEF2FF', text: '#4F46E5' },
    { bg: '#FDF2F8', text: '#DB2777' },
  ];

  return (
    <div style={{ maxWidth: '1080px', margin: '0 auto', padding: '1.25rem 1rem' }}>
      {/* Hero Principal */}
      <section
        style={{
          background: 'linear-gradient(135deg, #1E1B4B 0%, #312E81 100%)',
          borderRadius: '16px',
          padding: '1.85rem 1.4rem',
          color: '#FFFFFF',
          boxShadow: '0 10px 25px -5px rgba(30, 27, 75, 0.4)',
          marginBottom: '1.75rem',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        <div style={{ maxWidth: '680px', position: 'relative', zIndex: 2 }}>
          <h1
            style={{
              fontSize: 'clamp(1.45rem, 4.5vw, 2.15rem)',
              fontWeight: 800,
              lineHeight: 1.2,
              marginBottom: '0.6rem',
              color: '#F8FAFC',
            }}
          >
            {museu?.nome || 'Bem-vindo ao Museu!'}
          </h1>
          <p
            style={{
              fontSize: '0.92rem',
              color: '#CBD5E1',
              lineHeight: 1.5,
              marginBottom: '1.4rem',
            }}
          >
            {museu?.descricao ||
              'Explore obras de arte, descubra histórias e responda a desafios durante o percurso.'}
          </p>

          <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
            <button
              onClick={() => navigate('/percursos')}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.45rem',
                backgroundColor: '#FFFFFF',
                color: '#1E1B4B',
                padding: '0.75rem 1.15rem',
                borderRadius: '8px',
                fontSize: '0.88rem',
                fontWeight: 700,
                boxShadow: '0 2px 6px rgba(0,0,0,0.15)',
              }}
            >
              <Compass size={17} color="#4F46E5" />
              <span>Ver Percursos</span>
            </button>

            <button
              onClick={() => navigate('/scan')}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.45rem',
                backgroundColor: '#4F46E5',
                color: '#FFFFFF',
                padding: '0.75rem 1.15rem',
                borderRadius: '8px',
                fontSize: '0.88rem',
                fontWeight: 700,
                border: '1px solid #818CF8',
              }}
            >
              <QrCode size={17} />
              <span>Ler Código QR</span>
            </button>
          </div>
        </div>
      </section>

      {/* Resumo Rápido da Sessão */}
      {resumo && (
        <section
          onClick={() => navigate('/percursos')}
          style={{
            backgroundColor: 'var(--bg-card)',
            border: '1px solid var(--border-color)',
            borderRadius: '12px',
            padding: '0.9rem 1.15rem',
            marginBottom: '1.75rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '0.75rem',
            cursor: 'pointer',
            boxShadow: 'var(--card-shadow)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <Award size={20} color="#D97706" />
            <div>
              <div style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                A sua visita: {resumo.pontosVisitados.length} obras visitadas • {resumo.pontuacaoTotal} XP
              </div>
              <div style={{ fontSize: '0.74rem', color: 'var(--text-secondary)' }}>
                {resumo.distincoesConquistadas.length > 0
                  ? `${resumo.distincoesConquistadas.length} distinção(ões) conquistada(s)!`
                  : 'Complete um percurso e os desafios para ganhar uma distinção virtual.'}
              </div>
            </div>
          </div>
          <span style={{ fontSize: '0.78rem', fontWeight: 700, color: '#4F46E5' }}>Ver Progresso →</span>
        </section>
      )}

      {/* Barra de Pesquisa Global do Guia */}
      <div style={{ marginBottom: '1.75rem' }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.6rem',
            backgroundColor: 'var(--bg-card)',
            border: '1px solid var(--border-color)',
            borderRadius: '10px',
            padding: '0.7rem 1rem',
            boxShadow: 'var(--card-shadow)',
          }}
        >
          <Search size={18} color="var(--text-muted)" />
          <input
            type="text"
            value={pesquisa}
            onChange={(e) => setPesquisa(e.target.value)}
            placeholder="Pesquisar obras, autores ou código QR..."
            style={{
              width: '100%',
              background: 'transparent',
              border: 'none',
              outline: 'none',
              color: 'var(--text-primary)',
              fontSize: '0.9rem',
            }}
          />
          {pesquisa && (
            <button
              onClick={() => setPesquisa('')}
              style={{ background: 'none', color: 'var(--text-muted)', fontSize: '0.78rem', fontWeight: 700 }}
            >
              Limpar
            </button>
          )}
        </div>
      </div>

      {/* Percursos Recomendados */}
      {!pesquisa && !salaSelecionada && (
        <section id="percursos" style={{ marginBottom: '2rem' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: '1rem',
              gap: '0.5rem',
            }}
          >
            <h2 style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--text-primary)' }}>
              Percursos Recomendados
            </h2>
            <button
              onClick={() => navigate('/percursos')}
              style={{ background: 'none', fontSize: '0.8rem', fontWeight: 700, color: '#4F46E5' }}
            >
              Ver todos ({percursos.length}) →
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
            {percursos.map((perc) => {
              const prog = resumo?.progressoPercursos?.find((p) => p.percursoId === perc._id);
              return (
                <div
                  key={perc._id}
                  onClick={() => navigate('/percursos')}
                  style={{
                    backgroundColor: 'var(--bg-card)',
                    border: '1px solid var(--border-color)',
                    borderRadius: '12px',
                    padding: '1.15rem',
                    boxShadow: 'var(--card-shadow)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '1rem',
                    cursor: 'pointer',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', minWidth: 0 }}>
                    <div
                      style={{
                        width: '50px',
                        height: '50px',
                        borderRadius: '10px',
                        backgroundColor: '#EEF2FF',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '1.4rem',
                        flexShrink: 0,
                      }}
                    >
                      🎨
                    </div>
                    <div style={{ minWidth: 0 }}>
                      <h3
                        style={{
                          fontSize: '0.98rem',
                          fontWeight: 800,
                          color: 'var(--text-primary)',
                          marginBottom: '0.2rem',
                        }}
                      >
                        {perc.nome}
                      </h3>
                      <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginBottom: '0.4rem' }}>
                        ⏱️ {perc.duracaoEstimada} min • {perc.pontos?.length || 0} Obras
                      </p>
                      <span
                        style={{
                          backgroundColor: '#ECFDF5',
                          color: '#059669',
                          padding: '0.15rem 0.5rem',
                          borderRadius: '4px',
                          fontSize: '0.7rem',
                          fontWeight: 700,
                        }}
                      >
                        Progresso: {prog?.percentagem ?? 0}%
                      </span>
                    </div>
                  </div>
                  <ChevronRight size={18} color="var(--text-muted)" style={{ flexShrink: 0 }} />
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Explorar por Salas */}
      <section id="salas" style={{ marginBottom: '2rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.9rem' }}>
          <h2 style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--text-primary)' }}>
            Explorar por Salas
          </h2>
          {salaSelecionada && (
            <button
              onClick={() => setSalaSelecionada('')}
              style={{ background: 'none', color: '#4F46E5', fontSize: '0.8rem', fontWeight: 700 }}
            >
              Mostrar todas as salas
            </button>
          )}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.7rem' }}>
          {salas.map((sala, idx) => {
            const color = badgeColors[idx % badgeColors.length];
            const ativa = salaSelecionada === sala._id;
            return (
              <div
                key={sala._id}
                onClick={() => setSalaSelecionada(ativa ? '' : sala._id)}
                style={{
                  backgroundColor: 'var(--bg-card)',
                  border: ativa ? '2px solid #4F46E5' : '1px solid var(--border-color)',
                  borderRadius: '10px',
                  padding: '0.9rem 1rem',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  boxShadow: 'var(--card-shadow)',
                  cursor: 'pointer',
                  gap: '0.75rem',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', minWidth: 0 }}>
                  <div
                    style={{
                      width: '38px',
                      height: '38px',
                      borderRadius: '50%',
                      backgroundColor: color.bg,
                      color: color.text,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontWeight: 800,
                      fontSize: '0.82rem',
                      flexShrink: 0,
                    }}
                  >
                    S{idx + 1}
                  </div>
                  <div style={{ minWidth: 0 }}>
                    <h4 style={{ fontSize: '0.92rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                      {sala.nome}
                    </h4>
                    <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                      {sala.piso} • {sala.totalPontos} Pontos de Interesse
                    </p>
                  </div>
                </div>
                <ChevronRight size={16} color="var(--text-muted)" style={{ flexShrink: 0 }} />
              </div>
            );
          })}
        </div>
      </section>

      {/* Obras Publicadas */}
      <section style={{ marginBottom: '2rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
          <h2 style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--text-primary)' }}>
            Obras &amp; Pontos de Interesse
          </h2>
          <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
            {loading ? 'A carregar...' : `${pontos.length} encontradas`}
          </span>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
            gap: '1rem',
          }}
        >
          {pontos.map((ponto) => (
            <div
              key={ponto._id}
              onClick={() => navigate(`/obra/${ponto.codigoQR}`)}
              style={{
                backgroundColor: 'var(--bg-card)',
                border: '1px solid var(--border-color)',
                borderRadius: '12px',
                overflow: 'hidden',
                boxShadow: 'var(--card-shadow)',
                cursor: 'pointer',
              }}
            >
              <div style={{ height: '150px', backgroundColor: '#1E293B', position: 'relative' }}>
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
                <span
                  style={{
                    position: 'absolute',
                    bottom: 8,
                    left: 8,
                    backgroundColor: 'rgba(15,23,42,0.8)',
                    color: '#FFFFFF',
                    padding: '0.2rem 0.5rem',
                    borderRadius: '4px',
                    fontSize: '0.68rem',
                    fontWeight: 700,
                  }}
                >
                  {ponto.categoria}
                </span>
              </div>
              <div style={{ padding: '0.9rem' }}>
                <h4 style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.25rem' }}>
                  {ponto.titulo}
                </h4>
                <p style={{ fontSize: '0.76rem', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>
                  {ponto.autor}
                </p>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.72rem', color: '#4F46E5', fontWeight: 700 }}>
                  <span>{ponto.sala?.nome || 'Galeria'}</span>
                  <span>Consultar →</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Informações do Museu */}
      {museu && (
        <section
          style={{
            backgroundColor: 'var(--bg-input)',
            border: '1px solid var(--border-color)',
            borderRadius: '12px',
            padding: '1.1rem',
            display: 'flex',
            flexWrap: 'wrap',
            gap: '1rem',
            justifyContent: 'space-between',
            fontSize: '0.78rem',
            color: 'var(--text-secondary)',
          }}
        >
          <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <Clock size={15} /> {museu.horario}
          </span>
          <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <MapPin size={15} /> {museu.contactos?.morada}
          </span>
          <span>✉️ {museu.contactos?.email}</span>
        </section>
      )}
    </div>
  );
};
