import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { useVisitor } from '../context/VisitorContext';
import { Award, Check, ChevronRight, Clock, Compass } from 'lucide-react';

interface Percurso {
  _id: string;
  nome: string;
  descricao: string;
  duracaoEstimada: number;
  pontos: {
    _id: string;
    titulo: string;
    codigoQR: string;
    sala?: { nome: string };
  }[];
  distincaoVirtual: { titulo: string; descricao: string };
}

export const Percursos: React.FC = () => {
  const navigate = useNavigate();
  const { resumo, perfilVisitante } = useVisitor();
  const [percursos, setPercursos] = useState<Percurso[]>([]);
  const [percursoAtivo, setPercursoAtivo] = useState<string>('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/percursos')
      .then((res) => {
        const lista = res.data.dados || [];
        setPercursos(lista);
        if (lista.length > 0) setPercursoAtivo(lista[0]._id);
      })
      .finally(() => setLoading(false));
  }, []);

  const visitadosSet = new Set(resumo?.pontosVisitados?.map((p) => p.pontoId) || []);
  const selecionado = percursos.find((p) => p._id === percursoAtivo);
  const progAtual = resumo?.progressoPercursos?.find((p) => p.percursoId === percursoAtivo);

  return (
    <div style={{ maxWidth: '880px', margin: '0 auto', padding: '1.25rem 1rem' }}>
      {/* Resumo Gamificado da Sessão */}
      <div
        style={{
          background: 'linear-gradient(135deg, #1E1B4B 0%, #312E81 100%)',
          borderRadius: '16px',
          padding: '1.5rem',
          color: '#FFFFFF',
          marginBottom: '1.75rem',
          boxShadow: '0 10px 25px -5px rgba(30, 27, 75, 0.4)',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
          <div>
            <span style={{ fontSize: '0.72rem', fontWeight: 700, color: '#C7D2FE', textTransform: 'uppercase' }}>
              {perfilVisitante ? `Visitante: ${perfilVisitante.nome}` : `Sessão #${resumo?.codigoSessao || '...'}`}
            </span>
            <h1 style={{ fontSize: '1.55rem', fontWeight: 800, marginTop: '0.2rem' }}>
              O Meu Progresso &amp; Percursos
            </h1>
          </div>

          <div
            style={{
              backgroundColor: 'rgba(255,255,255,0.14)',
              padding: '0.5rem 0.9rem',
              borderRadius: '20px',
              fontSize: '0.9rem',
              fontWeight: 800,
              color: '#FDE68A',
            }}
          >
            ⭐ {resumo?.pontuacaoTotal ?? 0} XP
          </div>
        </div>

        <div style={{ display: 'flex', gap: '1.25rem', marginTop: '1rem', fontSize: '0.82rem', color: '#CBD5E1', flexWrap: 'wrap' }}>
          <span>📍 {resumo?.pontosVisitados.length ?? 0} obras visitadas</span>
          <span>🎯 {resumo?.desafiosRespondidos.length ?? 0} desafios respondidos</span>
          <span>🎖️ {resumo?.distincoesConquistadas.length ?? 0} distinções virtuais</span>
        </div>

        {resumo && resumo.distincoesConquistadas.length > 0 && (
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginTop: '1rem' }}>
            {resumo.distincoesConquistadas.map((d) => (
              <span
                key={d.percursoId}
                style={{
                  backgroundColor: '#FEF3C7',
                  color: '#92400E',
                  padding: '0.3rem 0.7rem',
                  borderRadius: '14px',
                  fontSize: '0.75rem',
                  fontWeight: 800,
                }}
              >
                🎖️ {d.titulo}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Seletor de Percursos */}
      <div style={{ display: 'flex', gap: '0.75rem', overflowX: 'auto', marginBottom: '1.5rem', paddingBottom: '0.25rem' }}>
        {percursos.map((p) => {
          const ativo = p._id === percursoAtivo;
          return (
            <button
              key={p._id}
              onClick={() => setPercursoAtivo(p._id)}
              style={{
                padding: '0.75rem 1rem',
                borderRadius: '10px',
                border: ativo ? '2px solid #4F46E5' : '1px solid var(--border-color)',
                backgroundColor: ativo ? 'var(--accent-light)' : 'var(--bg-card)',
                color: 'var(--text-primary)',
                textAlign: 'left',
                minWidth: '220px',
                flexShrink: 0,
              }}
            >
              <div style={{ fontSize: '0.9rem', fontWeight: 800, marginBottom: '0.2rem' }}>{p.nome}</div>
              <div style={{ fontSize: '0.74rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                <Clock size={12} /> {p.duracaoEstimada} min • {p.pontos.length} paragens
              </div>
            </button>
          );
        })}
      </div>

      {loading && <p style={{ color: 'var(--text-secondary)' }}>A carregar percursos...</p>}

      {/* Detalhe e Timeline do Percurso Selecionado */}
      {selecionado && (
        <div
          style={{
            backgroundColor: 'var(--bg-card)',
            border: '1px solid var(--border-color)',
            borderRadius: '14px',
            padding: '1.35rem',
            boxShadow: 'var(--card-shadow)',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
            <div>
              <h2 style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--text-primary)' }}>{selecionado.nome}</h2>
              <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
                {selecionado.descricao}
              </p>
            </div>
            <span
              style={{
                backgroundColor: progAtual?.concluido ? '#ECFDF5' : '#EEF2FF',
                color: progAtual?.concluido ? '#059669' : '#4F46E5',
                padding: '0.3rem 0.7rem',
                borderRadius: '14px',
                fontSize: '0.76rem',
                fontWeight: 800,
              }}
            >
              {progAtual?.percentagem ?? 0}% Concluído
            </span>
          </div>

          {/* Barra de Progresso */}
          <div style={{ width: '100%', height: '8px', backgroundColor: 'var(--bg-input)', borderRadius: '4px', overflow: 'hidden', marginBottom: '1.25rem' }}>
            <div
              style={{
                width: `${progAtual?.percentagem ?? 0}%`,
                height: '100%',
                backgroundColor: progAtual?.concluido ? '#10B981' : '#4F46E5',
                transition: 'width 0.3s ease',
              }}
            />
          </div>

          {/* Distinção do Percurso */}
          <div
            style={{
              backgroundColor: progAtual?.concluido ? '#ECFDF5' : '#FFFBEB',
              border: `1px solid ${progAtual?.concluido ? '#10B981' : '#FDE68A'}`,
              borderRadius: '10px',
              padding: '0.85rem 1rem',
              display: 'flex',
              alignItems: 'center',
              gap: '0.75rem',
              marginBottom: '1.5rem',
            }}
          >
            <Award size={22} color={progAtual?.concluido ? '#059669' : '#D97706'} style={{ flexShrink: 0 }} />
            <div>
              <div style={{ fontSize: '0.84rem', fontWeight: 800, color: progAtual?.concluido ? '#065F46' : '#92400E' }}>
                Distinção Virtual: {selecionado.distincaoVirtual?.titulo}
              </div>
              <div style={{ fontSize: '0.74rem', color: progAtual?.concluido ? '#047857' : '#B45309' }}>
                {progAtual?.concluido
                  ? 'Conquistada! Concluiu todos os pontos e desafios deste percurso.'
                  : 'Visite todas as paragens e responda aos desafios para desbloquear.'}
              </div>
            </div>
          </div>

          {/* Lista Ordenada de Etapas */}
          <h3 style={{ fontSize: '0.95rem', fontWeight: 800, marginBottom: '0.9rem' }}>Etapas do Percurso</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {selecionado.pontos.map((ponto, idx) => {
              const feito = visitadosSet.has(ponto._id);
              return (
                <div
                  key={ponto._id}
                  onClick={() => navigate(`/obra/${ponto.codigoQR}`)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.85rem',
                    padding: '0.85rem',
                    borderRadius: '10px',
                    border: feito ? '1px solid #10B981' : '1px solid var(--border-color)',
                    backgroundColor: 'var(--bg-input)',
                    cursor: 'pointer',
                  }}
                >
                  <div
                    style={{
                      width: '30px',
                      height: '30px',
                      borderRadius: '50%',
                      backgroundColor: feito ? '#10B981' : '#4F46E5',
                      color: '#FFFFFF',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '0.8rem',
                      fontWeight: 800,
                      flexShrink: 0,
                    }}
                  >
                    {feito ? <Check size={16} /> : idx + 1}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                      {ponto.titulo}
                    </div>
                    <div style={{ fontSize: '0.74rem', color: 'var(--text-secondary)' }}>
                      {ponto.sala?.nome || 'Museu'} • {feito ? 'Visitado' : 'Por visitar'}
                    </div>
                  </div>
                  <ChevronRight size={17} color="var(--text-muted)" />
                </div>
              );
            })}
          </div>

          <button
            onClick={() => navigate('/apoio')}
            style={{
              marginTop: '1.5rem',
              width: '100%',
              padding: '0.8rem',
              borderRadius: '10px',
              backgroundColor: 'var(--bg-input)',
              border: '1px solid var(--border-color)',
              color: 'var(--text-primary)',
              fontWeight: 700,
              fontSize: '0.84rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.45rem',
            }}
          >
            <Compass size={16} color="#4F46E5" />
            <span>Concluiu a visita? Avalie a experiência (1 a 5 estrelas)</span>
          </button>
        </div>
      )}
    </div>
  );
};
