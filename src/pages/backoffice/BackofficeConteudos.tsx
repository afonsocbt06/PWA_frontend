import React, { useEffect, useState } from 'react';
import { api, API_URL, resolveMediaUrl } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { BackofficeLayout } from '../../components/BackofficeLayout';
import { Plus, Trash2, Edit3, QrCode, Upload, ArrowUp, ArrowDown, Download, Smartphone } from 'lucide-react';

interface Sala {
  _id: string;
  nome: string;
  piso: string;
  descricao: string;
  ordem: number;
  estado: 'Publicado' | 'Rascunho';
}

interface Ponto {
  _id: string;
  titulo: string;
  autor: string;
  sala: any;
  categoria: string;
  descricao: string;
  imagemUrl: string;
  galeria: string[];
  documentosPdf: { nome: string; url: string }[];
  videoUrl: string;
  audioUrl: string;
  estado: 'Publicado' | 'Rascunho';
  codigoQR: string;
  layoutConfig: {
    modelo: 'destaque' | 'lado_a_lado';
    ordemSeccoes: string[];
    seccoesAtivas: { galeria: boolean; video: boolean; documentos: boolean; desafio: boolean };
  };
}

export const BackofficeConteudos: React.FC = () => {
  const { user } = useAuth();
  const podePublicar = user?.perfil === 'Administrador' || user?.perfil === 'Gestor';
  const isAdmin = user?.perfil === 'Administrador';

  const [tab, setTab] = useState<'pontos' | 'layout' | 'salas' | 'museu'>('pontos');
  const [salas, setSalas] = useState<Sala[]>([]);
  const [pontos, setPontos] = useState<Ponto[]>([]);
  const [totalPontos, setTotalPontos] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const [search, setSearch] = useState('');
  const [filtroSala, setFiltroSala] = useState('');
  const [filtroCategoria, setFiltroCategoria] = useState('');
  const [filtroEstado, setFiltroEstado] = useState('');
  const [sortBy, setSortBy] = useState('createdAt');
  const [order, setOrder] = useState<'asc' | 'desc'>('desc');

  const [pontoFormAberto, setPontoFormAberto] = useState(false);
  const [pontoEditId, setPontoEditId] = useState<string | null>(null);
  const [pTitulo, setPTitulo] = useState('');
  const [pAutor, setPAutor] = useState('');
  const [pSala, setPSala] = useState('');
  const [pCategoria, setPCategoria] = useState('Pintura a Óleo');
  const [pDescricao, setPDescricao] = useState('');
  const [pImagemUrl, setPImagemUrl] = useState('');
  const [pVideoUrl, setPVideoUrl] = useState('');
  const [pDocs, setPDocs] = useState<{ nome: string; url: string }[]>([]);
  const [pEstado, setPEstado] = useState<'Publicado' | 'Rascunho'>('Rascunho');

  const [qrModalPonto, setQrModalPonto] = useState<Ponto | null>(null);

  const [layoutPontoId, setLayoutPontoId] = useState('');
  const [layoutModelo, setLayoutModelo] = useState<'destaque' | 'lado_a_lado'>('destaque');
  const [layoutOrdem, setLayoutOrdem] = useState<string[]>(['descricao', 'galeria', 'video', 'documentos', 'desafio']);
  const [layoutAtivas, setLayoutAtivas] = useState({ galeria: true, video: true, documentos: true, desafio: true });
  const [layoutMsg, setLayoutMsg] = useState<string | null>(null);

  const [sEditId, setSEditId] = useState<string | null>(null);
  const [sNome, setSNome] = useState('');
  const [sPiso, setSPiso] = useState('Piso 1');
  const [sDesc, setSDesc] = useState('');
  const [sImagemUrl, setSImagemUrl] = useState('');
  const [sEstado, setSEstado] = useState<'Publicado' | 'Rascunho'>('Rascunho');

  const [museuNome, setMuseuNome] = useState('');
  const [museuDesc, setMuseuDesc] = useState('');
  const [museuHorario, setMuseuHorario] = useState('');
  const [museuEmail, setMuseuEmail] = useState('');
  const [museuTel, setMuseuTel] = useState('');
  const [museuMorada, setMuseuMorada] = useState('');
  const [museuImg, setMuseuImg] = useState('');
  const [museuMsg, setMuseuMsg] = useState<string | null>(null);

  const carregarSalas = async () => {
    const res = await api.get('/salas', { params: { limit: 100 } });
    const lista = res.data.dados || [];
    setSalas(lista);
    if (lista.length > 0 && !pSala) setPSala(lista[0]._id);
  };

  const carregarPontos = async () => {
    const params: any = { page, limit: 6, sortBy, order };
    if (search.trim()) params.search = search.trim();
    if (filtroSala) params.sala = filtroSala;
    if (filtroCategoria) params.categoria = filtroCategoria;
    if (filtroEstado) params.estado = filtroEstado;
    const res = await api.get('/pontos', { params });
    setPontos(res.data.dados || []);
    setTotalPontos(res.data.total || 0);
    setTotalPages(res.data.totalPages || 1);
  };

  useEffect(() => {
    carregarSalas();
    api.get('/museu').then((res) => {
      const m = res.data;
      setMuseuNome(m.nome || '');
      setMuseuDesc(m.descricao || '');
      setMuseuHorario(m.horario || '');
      setMuseuEmail(m.contactos?.email || '');
      setMuseuTel(m.contactos?.telefone || '');
      setMuseuMorada(m.contactos?.morada || '');
      setMuseuImg(m.imagemUrl || '');
    });
  }, []);

  useEffect(() => {
    carregarPontos();
  }, [page, search, filtroSala, filtroCategoria, filtroEstado, sortBy, order]);

  const uploadFicheiro = async (file: File): Promise<{ url: string; nomeOriginal: string }> => {
    const fd = new FormData();
    fd.append('ficheiro', file);
    const res = await api.post('/upload', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
    return { url: res.data.url, nomeOriginal: res.data.nomeOriginal };
  };

  const abrirNovoPonto = () => {
    setPontoEditId(null);
    setPTitulo('');
    setPAutor('');
    setPSala(salas[0]?._id || '');
    setPCategoria('Pintura a Óleo');
    setPDescricao('');
    setPImagemUrl('');
    setPVideoUrl('');
    setPDocs([]);
    setPEstado('Rascunho');
    setPontoFormAberto(true);
  };

  const abrirEditarPonto = (p: Ponto) => {
    setPontoEditId(p._id);
    setPTitulo(p.titulo);
    setPAutor(p.autor || '');
    setPSala(p.sala?._id || p.sala || '');
    setPCategoria(p.categoria);
    setPDescricao(p.descricao);
    setPImagemUrl(p.imagemUrl || '');
    setPVideoUrl(p.videoUrl || '');
    setPDocs(p.documentosPdf || []);
    setPEstado(p.estado);
    setPontoFormAberto(true);
  };

  const guardarPonto = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      titulo: pTitulo,
      autor: pAutor,
      sala: pSala,
      categoria: pCategoria,
      descricao: pDescricao,
      imagemUrl: pImagemUrl,
      videoUrl: pVideoUrl,
      documentosPdf: pDocs,
      estado: podePublicar ? pEstado : 'Rascunho',
    };
    if (pontoEditId) {
      await api.put(`/pontos/${pontoEditId}`, payload);
    } else {
      await api.post('/pontos', payload);
    }
    setPontoFormAberto(false);
    carregarPontos();
  };

  const removerPonto = async (id: string) => {
    if (!confirm('Remover este ponto de interesse?')) return;
    await api.delete(`/pontos/${id}`);
    carregarPontos();
  };

  const descarregarQr = async (ponto: Ponto, formato: 'svg' | 'png') => {
    const token = localStorage.getItem('museu_token');
    const res = await fetch(`${API_URL}/pontos/${ponto._id}/qrcode?formato=${formato}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${ponto.codigoQR}.${formato}`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const selecionarPontoLayout = (id: string) => {
    setLayoutPontoId(id);
    setLayoutMsg(null);
    const p = pontos.find((x) => x._id === id);
    if (p?.layoutConfig) {
      setLayoutModelo(p.layoutConfig.modelo || 'destaque');
      setLayoutOrdem(p.layoutConfig.ordemSeccoes || ['descricao', 'galeria', 'video', 'documentos', 'desafio']);
      setLayoutAtivas(p.layoutConfig.seccoesAtivas || { galeria: true, video: true, documentos: true, desafio: true });
    }
  };

  const moverSecao = (index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= layoutOrdem.length) return;
    const nova = [...layoutOrdem];
    [nova[index], nova[target]] = [nova[target], nova[index]];
    setLayoutOrdem(nova);
  };

  const guardarLayout = async (publicar: boolean) => {
    if (!layoutPontoId) return;
    const payload: any = {
      layoutConfig: {
        modelo: layoutModelo,
        ordemSeccoes: layoutOrdem,
        seccoesAtivas: layoutAtivas,
      },
    };
    if (publicar && podePublicar) payload.estado = 'Publicado';
    await api.put(`/pontos/${layoutPontoId}`, payload);
    setLayoutMsg(publicar && podePublicar ? 'Layout guardado e publicado!' : 'Configuração de layout guardada.');
    carregarPontos();
  };

  const limparFormSala = () => {
    setSEditId(null);
    setSNome('');
    setSPiso('Piso 1');
    setSDesc('');
    setSImagemUrl('');
    setSEstado('Rascunho');
  };

  const abrirEditarSala = (s: Sala & { imagemUrl?: string }) => {
    setSEditId(s._id);
    setSNome(s.nome);
    setSPiso(s.piso);
    setSDesc(s.descricao);
    setSImagemUrl(s.imagemUrl || '');
    setSEstado(s.estado);
  };

  const guardarSala = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      nome: sNome,
      piso: sPiso,
      descricao: sDesc,
      imagemUrl: sImagemUrl,
      estado: podePublicar ? sEstado : 'Rascunho',
    };
    if (sEditId) {
      await api.put(`/salas/${sEditId}`, payload);
    } else {
      await api.post('/salas', payload);
    }
    limparFormSala();
    carregarSalas();
  };

  const alternarEstadoSala = async (s: Sala) => {
    const novo = s.estado === 'Publicado' ? 'Rascunho' : 'Publicado';
    if (!confirm(`Alterar o estado da sala "${s.nome}" para ${novo}?`)) return;
    await api.put(`/salas/${s._id}`, { estado: novo });
    carregarSalas();
  };

  const removerSala = async (s: Sala) => {
    if (!confirm(`Remover a sala "${s.nome}"? Esta ação não pode ser revertida.`)) return;
    try {
      await api.delete(`/salas/${s._id}`);
      carregarSalas();
    } catch (err: any) {
      alert(err.response?.data?.mensagem || 'Não foi possível remover a sala.');
    }
  };

  const guardarMuseu = async (e: React.FormEvent) => {
    e.preventDefault();
    setMuseuMsg(null);
    await api.put('/museu', {
      nome: museuNome,
      descricao: museuDesc,
      horario: museuHorario,
      imagemUrl: museuImg,
      contactos: { email: museuEmail, telefone: museuTel, morada: museuMorada },
    });
    setMuseuMsg('Dados do museu atualizados com sucesso!');
  };

  const pontoPreview = pontos.find((p) => p._id === layoutPontoId) || pontos[0];

  return (
    <BackofficeLayout title="Salas, Pontos de Interesse & Layouts" breadcrumb="Backoffice / Conteúdos">
      {/* Sub-navegação */}
      <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '1.25rem' }}>
        {[
          { id: 'pontos', label: 'Pontos de Interesse & QR' },
          { id: 'layout', label: 'Editor de Layout' },
          { id: 'salas', label: 'Salas do Museu' },
          ...(isAdmin ? [{ id: 'museu', label: 'Dados do Museu' }] : []),
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id as any)}
            style={{
              padding: '0.55rem 1rem',
              borderRadius: '8px',
              fontSize: '0.84rem',
              fontWeight: 700,
              backgroundColor: tab === t.id ? '#4F46E5' : 'var(--bg-card)',
              color: tab === t.id ? '#FFFFFF' : 'var(--text-secondary)',
              border: '1px solid var(--border-color)',
            }}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'pontos' && (
        <>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.75rem' }}>
            <div style={{ fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
              Total: <strong>{totalPontos}</strong> pontos registados
            </div>
            <button
              onClick={abrirNovoPonto}
              style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', backgroundColor: '#4F46E5', color: '#FFFFFF', padding: '0.6rem 1rem', borderRadius: '8px', fontWeight: 700, fontSize: '0.84rem' }}
            >
              <Plus size={16} /> Novo Ponto de Interesse
            </button>
          </div>

          {/* Filtros e Ordenação */}
          <div style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '10px', padding: '0.85rem', marginBottom: '1rem', display: 'flex', gap: '0.65rem', flexWrap: 'wrap' }}>
            <input
              placeholder="Pesquisar título, autor, QR..."
              value={search}
              onChange={(e) => {
                setPage(1);
                setSearch(e.target.value);
              }}
              style={{ flex: 1, minWidth: '180px', padding: '0.5rem 0.75rem', borderRadius: '6px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-input)', color: 'var(--text-primary)', fontSize: '0.82rem' }}
            />
            <select
              value={filtroSala}
              onChange={(e) => {
                setPage(1);
                setFiltroSala(e.target.value);
              }}
              style={{ padding: '0.5rem', borderRadius: '6px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-input)', color: 'var(--text-primary)', fontSize: '0.82rem' }}
            >
              <option value="">Todas as Salas</option>
              {salas.map((s) => (
                <option key={s._id} value={s._id}>{s.nome}</option>
              ))}
            </select>
            <select
              value={filtroCategoria}
              onChange={(e) => {
                setPage(1);
                setFiltroCategoria(e.target.value);
              }}
              style={{ padding: '0.5rem', borderRadius: '6px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-input)', color: 'var(--text-primary)', fontSize: '0.82rem' }}
            >
              <option value="">Todas as Categorias</option>
              <option value="Pintura a Óleo">Pintura a Óleo</option>
              <option value="Retrato Real">Retrato Real</option>
              <option value="Ourivesaria Sacra">Ourivesaria Sacra</option>
              <option value="Arte Oriental">Arte Oriental</option>
              <option value="Cerâmica">Cerâmica</option>
              <option value="Escultura">Escultura</option>
            </select>
            <select
              value={filtroEstado}
              onChange={(e) => {
                setPage(1);
                setFiltroEstado(e.target.value);
              }}
              style={{ padding: '0.5rem', borderRadius: '6px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-input)', color: 'var(--text-primary)', fontSize: '0.82rem' }}
            >
              <option value="">Todos os Estados</option>
              <option value="Publicado">Publicado</option>
              <option value="Rascunho">Rascunho</option>
            </select>
            <select
              value={`${sortBy}:${order}`}
              onChange={(e) => {
                const [sb, ord] = e.target.value.split(':');
                setSortBy(sb);
                setOrder(ord as 'asc' | 'desc');
              }}
              style={{ padding: '0.5rem', borderRadius: '6px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-input)', color: 'var(--text-primary)', fontSize: '0.82rem' }}
            >
              <option value="createdAt:desc">Mais recentes</option>
              <option value="titulo:asc">Título (A-Z)</option>
              <option value="visitasContador:desc">Mais visitados</option>
            </select>
          </div>

          {/* Tabela */}
          <div style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '12px', overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.84rem' }}>
              <thead>
                <tr style={{ backgroundColor: 'var(--bg-input)', textAlign: 'left', color: 'var(--text-secondary)', fontSize: '0.75rem' }}>
                  <th style={{ padding: '0.75rem 1rem' }}>OBRA / CÓDIGO</th>
                  <th style={{ padding: '0.75rem' }}>SALA</th>
                  <th style={{ padding: '0.75rem' }}>CATEGORIA</th>
                  <th style={{ padding: '0.75rem' }}>ESTADO</th>
                  <th style={{ padding: '0.75rem 1rem', textAlign: 'right' }}>AÇÕES</th>
                </tr>
              </thead>
              <tbody>
                {pontos.map((p) => (
                  <tr key={p._id} style={{ borderTop: '1px solid var(--border-color)' }}>
                    <td style={{ padding: '0.75rem 1rem' }}>
                      <div style={{ fontWeight: 700 }}>{p.titulo}</div>
                      <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>{p.codigoQR} • {p.autor}</div>
                    </td>
                    <td style={{ padding: '0.75rem' }}>{p.sala?.nome || '-'}</td>
                    <td style={{ padding: '0.75rem' }}>{p.categoria}</td>
                    <td style={{ padding: '0.75rem' }}>
                      <span
                        style={{
                          padding: '0.2rem 0.55rem',
                          borderRadius: '12px',
                          fontSize: '0.72rem',
                          fontWeight: 700,
                          backgroundColor: p.estado === 'Publicado' ? '#ECFDF5' : '#FEF3C7',
                          color: p.estado === 'Publicado' ? '#059669' : '#D97706',
                        }}
                      >
                        {p.estado}
                      </span>
                    </td>
                    <td style={{ padding: '0.75rem 1rem', textAlign: 'right', whiteSpace: 'nowrap' }}>
                      <button
                        onClick={() => setQrModalPonto(p)}
                        style={{ padding: '0.35rem 0.6rem', borderRadius: '6px', backgroundColor: 'var(--bg-input)', color: 'var(--text-primary)', fontSize: '0.75rem', fontWeight: 600, marginRight: '0.4rem' }}
                      >
                        <QrCode size={14} style={{ verticalAlign: 'middle' }} /> QR
                      </button>
                      <button
                        onClick={() => abrirEditarPonto(p)}
                        style={{ padding: '0.35rem 0.6rem', borderRadius: '6px', backgroundColor: '#EEF2FF', color: '#4F46E5', fontSize: '0.75rem', fontWeight: 600, marginRight: '0.4rem' }}
                      >
                        <Edit3 size={14} style={{ verticalAlign: 'middle' }} /> Editar
                      </button>
                      {podePublicar && (
                        <button
                          onClick={() => removerPonto(p._id)}
                          style={{ padding: '0.35rem 0.5rem', borderRadius: '6px', backgroundColor: '#FEE2E2', color: '#DC2626' }}
                        >
                          <Trash2 size={14} />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Paginação */}
            <div style={{ padding: '0.85rem 1rem', borderTop: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.8rem' }}>
              <span>Página {page} de {totalPages}</span>
              <div style={{ display: 'flex', gap: '0.4rem' }}>
                <button disabled={page <= 1} onClick={() => setPage((p) => p - 1)} style={{ padding: '0.3rem 0.65rem', borderRadius: '6px', backgroundColor: 'var(--bg-input)' }}>
                  Anterior
                </button>
                <button disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)} style={{ padding: '0.3rem 0.65rem', borderRadius: '6px', backgroundColor: 'var(--bg-input)' }}>
                  Seguinte
                </button>
              </div>
            </div>
          </div>
        </>
      )}

      {tab === 'layout' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.5rem', alignItems: 'start' }}>
          {/* Configuração */}
          <div style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '12px', padding: '1.35rem' }}>
            <h2 style={{ fontSize: '1.05rem', fontWeight: 800, marginBottom: '0.75rem' }}>Editor de Layout de Ponto</h2>
            <select
              value={layoutPontoId || pontoPreview?._id || ''}
              onChange={(e) => selecionarPontoLayout(e.target.value)}
              style={{ width: '100%', padding: '0.6rem', borderRadius: '8px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-input)', color: 'var(--text-primary)', marginBottom: '1.1rem' }}
            >
              {pontos.map((p) => (
                <option key={p._id} value={p._id}>{p.titulo} ({p.estado})</option>
              ))}
            </select>

            <div style={{ fontSize: '0.84rem', fontWeight: 700, marginBottom: '0.5rem' }}>1. Modelo de Apresentação</div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.65rem', marginBottom: '1.2rem' }}>
              <button
                type="button"
                onClick={() => setLayoutModelo('destaque')}
                style={{
                  padding: '0.75rem',
                  borderRadius: '8px',
                  border: layoutModelo === 'destaque' ? '2px solid #4F46E5' : '1px solid var(--border-color)',
                  backgroundColor: layoutModelo === 'destaque' ? 'var(--accent-light)' : 'var(--bg-input)',
                  color: 'var(--text-primary)',
                  textAlign: 'left',
                  fontSize: '0.8rem',
                  fontWeight: 700,
                }}
              >
                Imagem em Destaque
              </button>
              <button
                type="button"
                onClick={() => setLayoutModelo('lado_a_lado')}
                style={{
                  padding: '0.75rem',
                  borderRadius: '8px',
                  border: layoutModelo === 'lado_a_lado' ? '2px solid #4F46E5' : '1px solid var(--border-color)',
                  backgroundColor: layoutModelo === 'lado_a_lado' ? 'var(--accent-light)' : 'var(--bg-input)',
                  color: 'var(--text-primary)',
                  textAlign: 'left',
                  fontSize: '0.8rem',
                  fontWeight: 700,
                }}
              >
                Imagem &amp; Texto Lado a Lado
              </button>
            </div>

            <div style={{ fontSize: '0.84rem', fontWeight: 700, marginBottom: '0.5rem' }}>2. Ordenar &amp; Ativar/Ocultar Secções</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem', marginBottom: '1.25rem' }}>
              {layoutOrdem.map((sec, idx) => {
                const opcional = sec !== 'descricao';
                const ativa = opcional ? (layoutAtivas as any)[sec] : true;
                return (
                  <div key={sec} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.55rem 0.75rem', borderRadius: '8px', backgroundColor: 'var(--bg-input)', border: '1px solid var(--border-color)' }}>
                    <span style={{ fontSize: '0.82rem', fontWeight: 700, textTransform: 'capitalize' }}>{sec}</span>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                      {opcional && (
                        <button
                          type="button"
                          onClick={() => setLayoutAtivas((prev: any) => ({ ...prev, [sec]: !prev[sec] }))}
                          style={{
                            padding: '0.2rem 0.5rem',
                            borderRadius: '6px',
                            backgroundColor: ativa ? '#10B981' : '#94A3B8',
                            color: '#FFFFFF',
                            fontSize: '0.7rem',
                            fontWeight: 700,
                          }}
                        >
                          {ativa ? 'Visível' : 'Oculta'}
                        </button>
                      )}
                      <button type="button" onClick={() => moverSecao(idx, -1)} style={{ padding: '4px', background: 'var(--bg-surface)', borderRadius: 4 }}>
                        <ArrowUp size={13} />
                      </button>
                      <button type="button" onClick={() => moverSecao(idx, 1)} style={{ padding: '4px', background: 'var(--bg-surface)', borderRadius: 4 }}>
                        <ArrowDown size={13} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {layoutMsg && <div style={{ padding: '0.6rem', backgroundColor: '#ECFDF5', color: '#065F46', borderRadius: '6px', fontSize: '0.8rem', fontWeight: 700, marginBottom: '0.85rem' }}>{layoutMsg}</div>}

            <div style={{ display: 'flex', gap: '0.65rem' }}>
              <button onClick={() => guardarLayout(false)} style={{ flex: 1, padding: '0.7rem', borderRadius: '8px', backgroundColor: '#4F46E5', color: '#FFFFFF', fontWeight: 700, fontSize: '0.84rem' }}>
                Guardar Layout
              </button>
              {podePublicar && (
                <button onClick={() => guardarLayout(true)} style={{ flex: 1, padding: '0.7rem', borderRadius: '8px', backgroundColor: '#10B981', color: '#FFFFFF', fontWeight: 700, fontSize: '0.84rem' }}>
                  Guardar &amp; Publicar
                </button>
              )}
            </div>
          </div>

          {/* Pré-visualização Mobile 1:1 */}
          <div style={{ display: 'flex', justifyContent: 'center' }}>
            <div style={{ width: '340px', borderRadius: '28px', backgroundColor: '#0F172A', padding: '12px', boxShadow: '0 20px 35px rgba(0,0,0,0.25)' }}>
              <div style={{ backgroundColor: '#FFFFFF', color: '#0F172A', borderRadius: '20px', padding: '1rem', minHeight: '520px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem', fontSize: '0.7rem', fontWeight: 800, color: '#4F46E5' }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}><Smartphone size={13} /> PRÉ-VISUALIZAÇÃO</span>
                  <span>{layoutModelo === 'destaque' ? 'DESTAQUE' : 'LADO A LADO'}</span>
                </div>

                {pontoPreview && (
                  <>
                    <div style={{ display: 'grid', gridTemplateColumns: layoutModelo === 'lado_a_lado' ? '1fr 1fr' : '1fr', gap: '0.65rem', marginBottom: '0.85rem' }}>
                      <div style={{ height: layoutModelo === 'destaque' ? '130px' : '95px', borderRadius: '10px', overflow: 'hidden', backgroundColor: '#E2E8F0' }}>
                        {pontoPreview.imagemUrl && (
                          <img src={resolveMediaUrl(pontoPreview.imagemUrl)} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        )}
                      </div>
                      <div>
                        <div style={{ fontSize: '0.92rem', fontWeight: 800 }}>{pontoPreview.titulo}</div>
                        <div style={{ fontSize: '0.7rem', color: '#64748B' }}>{pontoPreview.autor}</div>
                      </div>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                      {layoutOrdem.map((sec) => {
                        if (sec !== 'descricao' && !(layoutAtivas as any)[sec]) return null;
                        return (
                          <div key={sec} style={{ padding: '0.5rem 0.65rem', borderRadius: '8px', backgroundColor: '#F8FAFC', border: '1px solid #E2E8F0', fontSize: '0.74rem' }}>
                            <strong style={{ textTransform: 'capitalize' }}>{sec}:</strong>{' '}
                            {sec === 'descricao' ? pontoPreview.descricao.slice(0, 75) + '...' : `Secção "${sec}" ativa`}
                          </div>
                        );
                      })}
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === 'salas' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem', alignItems: 'start' }}>
          <form onSubmit={guardarSala} style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '12px', padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <h2 style={{ fontSize: '1rem', fontWeight: 800 }}>{sEditId ? 'Editar Sala' : 'Nova Sala'}</h2>
            <input placeholder="Nome da sala" value={sNome} onChange={(e) => setSNome(e.target.value)} required style={{ padding: '0.6rem', borderRadius: '6px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-input)', color: 'var(--text-primary)' }} />
            <input placeholder="Piso (ex: Piso 1)" value={sPiso} onChange={(e) => setSPiso(e.target.value)} required style={{ padding: '0.6rem', borderRadius: '6px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-input)', color: 'var(--text-primary)' }} />
            <textarea placeholder="Descrição" value={sDesc} onChange={(e) => setSDesc(e.target.value)} required rows={3} style={{ padding: '0.6rem', borderRadius: '6px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-input)', color: 'var(--text-primary)' }} />
            <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.78rem', cursor: 'pointer' }}>
              <Upload size={14} /> {sImagemUrl ? 'Substituir imagem' : 'Carregar imagem'}
              <input
                type="file"
                accept="image/*"
                hidden
                onChange={async (e) => {
                  const f = e.target.files?.[0];
                  if (f) {
                    const res = await uploadFicheiro(f);
                    setSImagemUrl(res.url);
                  }
                }}
              />
            </label>
            {sImagemUrl && (
              <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', wordBreak: 'break-all' }}>{sImagemUrl}</div>
            )}
            {podePublicar && (
              <select value={sEstado} onChange={(e) => setSEstado(e.target.value as any)} style={{ padding: '0.6rem', borderRadius: '6px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-input)', color: 'var(--text-primary)' }}>
                <option value="Rascunho">Rascunho</option>
                <option value="Publicado">Publicado</option>
              </select>
            )}
            <div style={{ display: 'flex', gap: '0.6rem' }}>
              {sEditId && (
                <button type="button" onClick={limparFormSala} style={{ flex: 1, padding: '0.7rem', borderRadius: '8px', backgroundColor: 'var(--bg-input)', color: 'var(--text-primary)', fontWeight: 700 }}>
                  Cancelar
                </button>
              )}
              <button type="submit" style={{ flex: 1, backgroundColor: '#4F46E5', color: '#FFFFFF', padding: '0.7rem', borderRadius: '8px', fontWeight: 700 }}>
                {sEditId ? 'Guardar Alterações' : 'Criar Sala'}
              </button>
            </div>
          </form>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {salas.map((s) => (
              <div key={s._id} style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '10px', padding: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem' }}>
                <div>
                  <div style={{ fontWeight: 700 }}>{s.nome} ({s.piso})</div>
                  <div style={{ fontSize: '0.76rem', color: 'var(--text-secondary)' }}>{s.descricao}</div>
                </div>
                <div style={{ display: 'flex', gap: '0.4rem', alignItems: 'center', flexWrap: 'wrap', justifyContent: 'flex-end' }}>
                  {podePublicar && (
                    <button
                      onClick={() => alternarEstadoSala(s)}
                      style={{
                        padding: '0.35rem 0.65rem',
                        borderRadius: '8px',
                        fontSize: '0.74rem',
                        fontWeight: 700,
                        backgroundColor: s.estado === 'Publicado' ? '#ECFDF5' : '#FEF3C7',
                        color: s.estado === 'Publicado' ? '#059669' : '#D97706',
                      }}
                    >
                      {s.estado}
                    </button>
                  )}
                  <button
                    onClick={() => abrirEditarSala(s)}
                    disabled={!podePublicar && s.estado === 'Publicado'}
                    title={!podePublicar && s.estado === 'Publicado' ? 'Só Gestores ou Administradores podem editar salas publicadas.' : 'Editar sala'}
                    style={{ padding: '0.32rem', borderRadius: '6px', backgroundColor: '#EEF2FF', color: '#4F46E5', opacity: !podePublicar && s.estado === 'Publicado' ? 0.45 : 1 }}
                  >
                    <Edit3 size={14} />
                  </button>
                  {podePublicar && (
                    <button onClick={() => removerSala(s)} title="Remover sala" style={{ padding: '0.32rem', borderRadius: '6px', backgroundColor: '#FEE2E2', color: '#DC2626' }}>
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'museu' && isAdmin && (
        <form onSubmit={guardarMuseu} style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '12px', padding: '1.5rem', maxWidth: '640px', display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
          <h2 style={{ fontSize: '1.1rem', fontWeight: 800 }}>Configuração Geral do Museu</h2>
          {museuMsg && <div style={{ padding: '0.6rem', backgroundColor: '#ECFDF5', color: '#065F46', borderRadius: '6px', fontSize: '0.82rem', fontWeight: 700 }}>{museuMsg}</div>}
          <input value={museuNome} onChange={(e) => setMuseuNome(e.target.value)} placeholder="Nome do Museu" required style={{ padding: '0.65rem', borderRadius: '6px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-input)', color: 'var(--text-primary)' }} />
          <textarea value={museuDesc} onChange={(e) => setMuseuDesc(e.target.value)} placeholder="Descrição" rows={3} required style={{ padding: '0.65rem', borderRadius: '6px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-input)', color: 'var(--text-primary)' }} />
          <input value={museuHorario} onChange={(e) => setMuseuHorario(e.target.value)} placeholder="Horário" required style={{ padding: '0.65rem', borderRadius: '6px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-input)', color: 'var(--text-primary)' }} />
          <input value={museuEmail} onChange={(e) => setMuseuEmail(e.target.value)} placeholder="Email de contacto" required style={{ padding: '0.65rem', borderRadius: '6px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-input)', color: 'var(--text-primary)' }} />
          <input value={museuTel} onChange={(e) => setMuseuTel(e.target.value)} placeholder="Telefone" required style={{ padding: '0.65rem', borderRadius: '6px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-input)', color: 'var(--text-primary)' }} />
          <input value={museuMorada} onChange={(e) => setMuseuMorada(e.target.value)} placeholder="Morada" required style={{ padding: '0.65rem', borderRadius: '6px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-input)', color: 'var(--text-primary)' }} />
          <label style={{ fontSize: '0.78rem', fontWeight: 700 }}>
            Carregar Imagem de Apresentação:
            <input
              type="file"
              accept="image/*"
              onChange={async (e) => {
                const file = e.target.files?.[0];
                if (file) {
                  const res = await uploadFicheiro(file);
                  setMuseuImg(res.url);
                }
              }}
              style={{ display: 'block', marginTop: '0.35rem' }}
            />
          </label>
          <button type="submit" style={{ backgroundColor: '#4F46E5', color: '#FFFFFF', padding: '0.75rem', borderRadius: '8px', fontWeight: 700 }}>
            Guardar Dados do Museu
          </button>
        </form>
      )}

      {/* Modal Criar/Editar Ponto */}
      {pontoFormAberto && (
        <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(15,23,42,0.55)', zIndex: 250, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}>
          <form
            onSubmit={guardarPonto}
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderRadius: '14px',
              padding: '1.5rem',
              width: '100%',
              maxWidth: '560px',
              maxHeight: '90vh',
              overflowY: 'auto',
              display: 'flex',
              flexDirection: 'column',
              gap: '0.85rem',
            }}
          >
            <h2 style={{ fontSize: '1.1rem', fontWeight: 800 }}>{pontoEditId ? 'Editar Ponto de Interesse' : 'Novo Ponto de Interesse'}</h2>
            <input placeholder="Título da Obra" value={pTitulo} onChange={(e) => setPTitulo(e.target.value)} required style={{ padding: '0.6rem', borderRadius: '6px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-input)', color: 'var(--text-primary)' }} />
            <input placeholder="Autor / Época" value={pAutor} onChange={(e) => setPAutor(e.target.value)} style={{ padding: '0.6rem', borderRadius: '6px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-input)', color: 'var(--text-primary)' }} />
            <select value={pSala} onChange={(e) => setPSala(e.target.value)} required style={{ padding: '0.6rem', borderRadius: '6px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-input)', color: 'var(--text-primary)' }}>
              {salas.map((s) => (
                <option key={s._id} value={s._id}>{s.nome}</option>
              ))}
            </select>
            <input placeholder="Categoria" value={pCategoria} onChange={(e) => setPCategoria(e.target.value)} required style={{ padding: '0.6rem', borderRadius: '6px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-input)', color: 'var(--text-primary)' }} />
            <textarea placeholder="Descrição" value={pDescricao} onChange={(e) => setPDescricao(e.target.value)} rows={3} required style={{ padding: '0.6rem', borderRadius: '6px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-input)', color: 'var(--text-primary)' }} />
            <input placeholder="URL da Imagem ou faça upload abaixo" value={pImagemUrl} onChange={(e) => setPImagemUrl(e.target.value)} style={{ padding: '0.6rem', borderRadius: '6px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-input)', color: 'var(--text-primary)' }} />

            <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', fontSize: '0.76rem' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', cursor: 'pointer', backgroundColor: 'var(--bg-input)', padding: '0.45rem 0.7rem', borderRadius: '6px' }}>
                <Upload size={14} /> Carregar Imagem
                <input
                  type="file"
                  accept="image/*"
                  hidden
                  onChange={async (e) => {
                    const f = e.target.files?.[0];
                    if (f) {
                      const res = await uploadFicheiro(f);
                      setPImagemUrl(res.url);
                    }
                  }}
                />
              </label>

              <label style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', cursor: 'pointer', backgroundColor: 'var(--bg-input)', padding: '0.45rem 0.7rem', borderRadius: '6px' }}>
                <Upload size={14} /> Anexar PDF ({pDocs.length})
                <input
                  type="file"
                  accept="application/pdf"
                  hidden
                  onChange={async (e) => {
                    const f = e.target.files?.[0];
                    if (f) {
                      const res = await uploadFicheiro(f);
                      setPDocs((prev) => [...prev, { nome: res.nomeOriginal, url: res.url }]);
                    }
                  }}
                />
              </label>
            </div>

            <input placeholder="Link de Vídeo (YouTube/Vimeo)" value={pVideoUrl} onChange={(e) => setPVideoUrl(e.target.value)} style={{ padding: '0.6rem', borderRadius: '6px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-input)', color: 'var(--text-primary)' }} />

            {podePublicar && (
              <select value={pEstado} onChange={(e) => setPEstado(e.target.value as any)} style={{ padding: '0.6rem', borderRadius: '6px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-input)', color: 'var(--text-primary)' }}>
                <option value="Rascunho">Rascunho</option>
                <option value="Publicado">Publicado</option>
              </select>
            )}

            <div style={{ display: 'flex', gap: '0.65rem', marginTop: '0.5rem' }}>
              <button type="button" onClick={() => setPontoFormAberto(false)} style={{ flex: 1, padding: '0.7rem', borderRadius: '8px', backgroundColor: 'var(--bg-input)' }}>
                Cancelar
              </button>
              <button type="submit" style={{ flex: 1, padding: '0.7rem', borderRadius: '8px', backgroundColor: '#4F46E5', color: '#FFFFFF', fontWeight: 700 }}>
                Guardar Ponto
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Modal QR Code Download */}
      {qrModalPonto && (
        <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(15,23,42,0.55)', zIndex: 250, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}>
          <div style={{ backgroundColor: 'var(--bg-surface)', borderRadius: '14px', padding: '1.5rem', maxWidth: '380px', width: '100%', textAlign: 'center' }}>
            <h3 style={{ fontSize: '1.05rem', fontWeight: 800, marginBottom: '0.35rem' }}>{qrModalPonto.titulo}</h3>
            <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginBottom: '1rem' }}>Código: {qrModalPonto.codigoQR}</p>
            <div style={{ display: 'flex', gap: '0.6rem', marginBottom: '1rem' }}>
              <button
                onClick={() => descarregarQr(qrModalPonto, 'svg')}
                style={{ flex: 1, padding: '0.65rem', borderRadius: '8px', backgroundColor: '#4F46E5', color: '#FFFFFF', fontWeight: 700, fontSize: '0.82rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.35rem' }}
              >
                <Download size={15} /> Baixar SVG
              </button>
              <button
                onClick={() => descarregarQr(qrModalPonto, 'png')}
                style={{ flex: 1, padding: '0.65rem', borderRadius: '8px', backgroundColor: '#10B981', color: '#FFFFFF', fontWeight: 700, fontSize: '0.82rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.35rem' }}
              >
                <Download size={15} /> Baixar PNG
              </button>
            </div>
            <button onClick={() => setQrModalPonto(null)} style={{ width: '100%', padding: '0.6rem', borderRadius: '8px', backgroundColor: 'var(--bg-input)' }}>
              Fechar
            </button>
          </div>
        </div>
      )}
    </BackofficeLayout>
  );
};
