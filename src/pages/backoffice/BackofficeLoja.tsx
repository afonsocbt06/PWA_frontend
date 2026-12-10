import React, { useEffect, useState } from 'react';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { BackofficeLayout } from '../../components/BackofficeLayout';
import { Upload, Trash2, Edit3 } from 'lucide-react';

export const BackofficeLoja: React.FC = () => {
  const { user } = useAuth();
  const podeGerirEncomendas = user?.perfil === 'Administrador' || user?.perfil === 'Gestor';

  const [tab, setTab] = useState<'encomendas' | 'produtos'>(podeGerirEncomendas ? 'encomendas' : 'produtos');
  const [encomendas, setEncomendas] = useState<any[]>([]);
  const [filtroEstado, setFiltroEstado] = useState('');
  const [dataInicio, setDataInicio] = useState('');
  const [dataFim, setDataFim] = useState('');

  const [produtos, setProdutos] = useState<any[]>([]);
  const [editId, setEditId] = useState<string | null>(null);
  const [nome, setNome] = useState('');
  const [descricao, setDescricao] = useState('');
  const [categoria, setCategoria] = useState('Livros');
  const [preco, setPreco] = useState(15);
  const [stock, setStock] = useState(10);
  const [imagemUrl, setImagemUrl] = useState('');
  const [estadoProd, setEstadoProd] = useState<'Publicado' | 'Rascunho'>('Rascunho');

  const carregarEncomendas = async () => {
    if (!podeGerirEncomendas) return;
    const params: any = {};
    if (filtroEstado) params.estado = filtroEstado;
    if (dataInicio) params.dataInicio = dataInicio;
    if (dataFim) params.dataFim = dataFim;
    const res = await api.get('/encomendas', { params });
    setEncomendas(res.data.dados || []);
  };

  const carregarProdutos = async () => {
    const res = await api.get('/produtos', { params: { limit: 100 } });
    setProdutos(res.data.dados || []);
  };

  useEffect(() => {
    carregarEncomendas();
  }, [filtroEstado, dataInicio, dataFim]);

  useEffect(() => {
    carregarProdutos();
  }, []);

  const atualizarEstado = async (id: string, estado: string) => {
    await api.patch(`/encomendas/${id}/estado`, { estado });
    carregarEncomendas();
  };

  const limparFormProduto = () => {
    setEditId(null);
    setNome('');
    setDescricao('');
    setCategoria('Livros');
    setPreco(15);
    setStock(10);
    setImagemUrl('');
    setEstadoProd('Rascunho');
  };

  const abrirEditarProduto = (p: any) => {
    setEditId(p._id);
    setNome(p.nome);
    setDescricao(p.descricao);
    setCategoria(p.categoria);
    setPreco(p.preco);
    setStock(p.stock);
    setImagemUrl(p.imagemUrl || '');
    setEstadoProd(p.estado);
  };

  const guardarProduto = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      nome,
      descricao,
      categoria,
      preco: Number(preco),
      stock: Number(stock),
      imagemUrl,
      estado: podeGerirEncomendas ? estadoProd : 'Rascunho',
    };
    if (editId) {
      await api.put(`/produtos/${editId}`, payload);
    } else {
      await api.post('/produtos', payload);
    }
    limparFormProduto();
    carregarProdutos();
  };

  const alternarProduto = async (p: any) => {
    const novo = p.estado === 'Publicado' ? 'Rascunho' : 'Publicado';
    if (!confirm(`Alterar o estado do produto "${p.nome}" para ${novo}?`)) return;
    await api.put(`/produtos/${p._id}`, { estado: novo });
    carregarProdutos();
  };

  const removerProduto = async (p: any) => {
    if (!confirm(`Remover o produto "${p.nome}"? Esta ação não pode ser revertida.`)) return;
    try {
      await api.delete(`/produtos/${p._id}`);
      if (editId === p._id) limparFormProduto();
      carregarProdutos();
    } catch (err: any) {
      alert(err.response?.data?.mensagem || 'Não foi possível remover o produto.');
    }
  };

  return (
    <BackofficeLayout title="Loja do Museu & Encomendas" breadcrumb="Backoffice / Loja">
      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.25rem' }}>
        {podeGerirEncomendas && (
          <button
            onClick={() => setTab('encomendas')}
            style={{
              padding: '0.55rem 1rem',
              borderRadius: '8px',
              fontSize: '0.84rem',
              fontWeight: 700,
              backgroundColor: tab === 'encomendas' ? '#4F46E5' : 'var(--bg-card)',
              color: tab === 'encomendas' ? '#FFFFFF' : 'var(--text-secondary)',
              border: '1px solid var(--border-color)',
            }}
          >
            Encomendas ({encomendas.length})
          </button>
        )}
        <button
          onClick={() => setTab('produtos')}
          style={{
            padding: '0.55rem 1rem',
            borderRadius: '8px',
            fontSize: '0.84rem',
            fontWeight: 700,
            backgroundColor: tab === 'produtos' ? '#4F46E5' : 'var(--bg-card)',
            color: tab === 'produtos' ? '#FFFFFF' : 'var(--text-secondary)',
            border: '1px solid var(--border-color)',
          }}
        >
          Produtos &amp; Stock ({produtos.length})
        </button>
      </div>

      {tab === 'encomendas' && podeGerirEncomendas && (
        <>
          <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap', marginBottom: '1rem', backgroundColor: 'var(--bg-card)', padding: '0.85rem', borderRadius: '10px', border: '1px solid var(--border-color)' }}>
            <select value={filtroEstado} onChange={(e) => setFiltroEstado(e.target.value)} style={{ padding: '0.5rem', borderRadius: '6px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-input)', color: 'var(--text-primary)' }}>
              <option value="">Todos os Estados</option>
              <option value="confirmada">Confirmada</option>
              <option value="pronta_levantamento">Pronta para Levantamento</option>
              <option value="entregue">Entregue</option>
            </select>
            <input type="date" value={dataInicio} onChange={(e) => setDataInicio(e.target.value)} style={{ padding: '0.5rem', borderRadius: '6px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-input)', color: 'var(--text-primary)' }} />
            <input type="date" value={dataFim} onChange={(e) => setDataFim(e.target.value)} style={{ padding: '0.5rem', borderRadius: '6px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-input)', color: 'var(--text-primary)' }} />
          </div>

          <div style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '12px', overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.84rem' }}>
              <thead>
                <tr style={{ backgroundColor: 'var(--bg-input)', textAlign: 'left', color: 'var(--text-secondary)', fontSize: '0.75rem' }}>
                  <th style={{ padding: '0.75rem 1rem' }}>ENCOMENDA</th>
                  <th style={{ padding: '0.75rem' }}>VISITANTE</th>
                  <th style={{ padding: '0.75rem' }}>ARTIGOS</th>
                  <th style={{ padding: '0.75rem' }}>TOTAL</th>
                  <th style={{ padding: '0.75rem 1rem' }}>ESTADO</th>
                </tr>
              </thead>
              <tbody>
                {encomendas.map((enc) => (
                  <tr key={enc._id} style={{ borderTop: '1px solid var(--border-color)' }}>
                    <td style={{ padding: '0.75rem 1rem', fontWeight: 700 }}>{enc.codigo}</td>
                    <td style={{ padding: '0.75rem' }}>
                      <div>{enc.nomeCliente}</div>
                      <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>{enc.emailCliente}</div>
                    </td>
                    <td style={{ padding: '0.75rem', fontSize: '0.78rem' }}>
                      {enc.itens.map((i: any, idx: number) => (
                        <div key={idx}>{i.quantidade}x {i.nome}</div>
                      ))}
                    </td>
                    <td style={{ padding: '0.75rem', fontWeight: 800 }}>{enc.total.toFixed(2)} €</td>
                    <td style={{ padding: '0.75rem 1rem' }}>
                      <select
                        value={enc.estado}
                        onChange={(e) => atualizarEstado(enc._id, e.target.value)}
                        style={{ padding: '0.4rem 0.6rem', borderRadius: '6px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-input)', color: 'var(--text-primary)', fontWeight: 700, fontSize: '0.78rem' }}
                      >
                        <option value="confirmada">Confirmada</option>
                        <option value="pronta_levantamento">Pronta p/ Levantamento</option>
                        <option value="entregue">Entregue</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {tab === 'produtos' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.5rem', alignItems: 'start' }}>
          <form onSubmit={guardarProduto} style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '12px', padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <h2 style={{ fontSize: '1rem', fontWeight: 800 }}>{editId ? 'Editar Produto' : 'Novo Produto'}</h2>
            <input placeholder="Nome do produto" value={nome} onChange={(e) => setNome(e.target.value)} required style={{ padding: '0.6rem', borderRadius: '6px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-input)', color: 'var(--text-primary)' }} />
            <textarea placeholder="Descrição" value={descricao} onChange={(e) => setDescricao(e.target.value)} required rows={2} style={{ padding: '0.6rem', borderRadius: '6px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-input)', color: 'var(--text-primary)' }} />
            <input placeholder="Categoria" value={categoria} onChange={(e) => setCategoria(e.target.value)} required style={{ padding: '0.6rem', borderRadius: '6px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-input)', color: 'var(--text-primary)' }} />
            <div style={{ display: 'flex', gap: '0.6rem' }}>
              <input type="number" step="0.01" min={0} placeholder="Preço €" value={preco} onChange={(e) => setPreco(Number(e.target.value))} required style={{ flex: 1, padding: '0.6rem', borderRadius: '6px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-input)', color: 'var(--text-primary)' }} />
              <input type="number" min={0} placeholder="Stock" value={stock} onChange={(e) => setStock(Number(e.target.value))} required style={{ flex: 1, padding: '0.6rem', borderRadius: '6px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-input)', color: 'var(--text-primary)' }} />
            </div>
            <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.78rem', cursor: 'pointer' }}>
              <Upload size={14} /> Carregar Imagem
              <input
                type="file"
                accept="image/*"
                hidden
                onChange={async (e) => {
                  const f = e.target.files?.[0];
                  if (f) {
                    const fd = new FormData();
                    fd.append('ficheiro', f);
                    const res = await api.post('/upload', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
                    setImagemUrl(res.data.url);
                  }
                }}
              />
            </label>
            {podeGerirEncomendas && (
              <select value={estadoProd} onChange={(e) => setEstadoProd(e.target.value as any)} style={{ padding: '0.6rem', borderRadius: '6px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-input)', color: 'var(--text-primary)' }}>
                <option value="Rascunho">Rascunho</option>
                <option value="Publicado">Publicado</option>
              </select>
            )}
            <div style={{ display: 'flex', gap: '0.6rem' }}>
              {editId && (
                <button type="button" onClick={limparFormProduto} style={{ flex: 1, padding: '0.7rem', borderRadius: '8px', backgroundColor: 'var(--bg-input)', color: 'var(--text-primary)', fontWeight: 700 }}>
                  Cancelar
                </button>
              )}
              <button type="submit" style={{ flex: 1, backgroundColor: '#4F46E5', color: '#FFFFFF', padding: '0.7rem', borderRadius: '8px', fontWeight: 700 }}>
                {editId ? 'Guardar Alterações' : 'Guardar Produto'}
              </button>
            </div>
          </form>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.7rem' }}>
            {produtos.map((p) => (
              <div key={p._id} style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '10px', padding: '0.9rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.6rem' }}>
                <div>
                  <div style={{ fontWeight: 700 }}>{p.nome}</div>
                  <div style={{ fontSize: '0.76rem', color: 'var(--text-secondary)' }}>{p.preco.toFixed(2)} € • Stock: {p.stock} • {p.categoria}</div>
                </div>
                <div style={{ display: 'flex', gap: '0.4rem' }}>
                  {podeGerirEncomendas && (
                    <button onClick={() => alternarProduto(p)} style={{ padding: '0.3rem 0.6rem', borderRadius: '6px', fontSize: '0.72rem', fontWeight: 700, backgroundColor: p.estado === 'Publicado' ? '#ECFDF5' : '#FEF3C7', color: p.estado === 'Publicado' ? '#059669' : '#D97706' }}>
                      {p.estado}
                    </button>
                  )}
                  <button
                    onClick={() => abrirEditarProduto(p)}
                    disabled={!podeGerirEncomendas && p.estado === 'Publicado'}
                    title={!podeGerirEncomendas && p.estado === 'Publicado' ? 'Só Gestores ou Administradores podem editar produtos publicados.' : 'Editar produto'}
                    style={{ padding: '0.3rem', borderRadius: '6px', backgroundColor: '#EEF2FF', color: '#4F46E5', opacity: !podeGerirEncomendas && p.estado === 'Publicado' ? 0.45 : 1 }}
                  >
                    <Edit3 size={14} />
                  </button>
                  {podeGerirEncomendas && (
                    <button onClick={() => removerProduto(p)} title="Remover produto" style={{ padding: '0.3rem', borderRadius: '6px', backgroundColor: '#FEE2E2', color: '#DC2626' }}>
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </BackofficeLayout>
  );
};
