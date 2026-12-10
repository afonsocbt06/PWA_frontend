import React, { useEffect, useState } from 'react';
import { api, resolveMediaUrl } from '../services/api';
import { useVisitor } from '../context/VisitorContext';
import { ShoppingBag, Search, Trash2, Plus, Minus, CheckCircle, X } from 'lucide-react';

interface ProdutoItem {
  _id: string;
  nome: string;
  descricao: string;
  categoria: string;
  imagemUrl: string;
  preco: number;
  stock: number;
}

interface EncomendaItem {
  _id: string;
  codigo: string;
  nomeCliente: string;
  total: number;
  estado: 'confirmada' | 'pronta_levantamento' | 'entregue';
  criadoEm: string;
  itens: { nome: string; quantidade: number; precoUnitario: number }[];
}

export const Loja: React.FC = () => {
  const {
    carrinho,
    adicionarAoCarrinho,
    atualizarQuantidade,
    removerDoCarrinho,
    limparCarrinho,
    totalCarrinho,
    totalItensCarrinho,
  } = useVisitor();

  const [tab, setTab] = useState<'catalogo' | 'encomendas'>('catalogo');
  const [produtos, setProdutos] = useState<ProdutoItem[]>([]);
  const [encomendas, setEncomendas] = useState<EncomendaItem[]>([]);
  const [pesquisa, setPesquisa] = useState('');
  const [categoria, setCategoria] = useState('');
  const [carrinhoAberto, setCarrinhoAberto] = useState(false);

  const [nomeCliente, setNomeCliente] = useState('');
  const [emailCliente, setEmailCliente] = useState('');
  const [mensagemCompra, setMensagemCompra] = useState<string | null>(null);
  const [erroCompra, setErroCompra] = useState<string | null>(null);
  const [loadingCompra, setLoadingCompra] = useState(false);

  const carregarProdutos = async () => {
    const params: any = {};
    if (pesquisa.trim()) params.search = pesquisa.trim();
    if (categoria) params.categoria = categoria;
    const res = await api.get('/produtos', { params });
    setProdutos(res.data.dados || []);
  };

  const carregarEncomendas = async () => {
    try {
      const res = await api.get('/encomendas/minhas');
      setEncomendas(res.data || []);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    carregarProdutos();
  }, [pesquisa, categoria]);

  useEffect(() => {
    if (tab === 'encomendas') carregarEncomendas();
  }, [tab]);

  const confirmarEncomenda = async (e: React.FormEvent) => {
    e.preventDefault();
    setErroCompra(null);
    setMensagemCompra(null);
    setLoadingCompra(true);

    try {
      const res = await api.post('/encomendas', {
        nomeCliente,
        emailCliente,
        itens: carrinho.map((i) => ({ produtoId: i.produtoId, quantidade: i.quantidade })),
      });
      setMensagemCompra(`Encomenda ${res.data.encomenda.codigo} confirmada! Levantamento no balcão do museu.`);
      limparCarrinho();
      setNomeCliente('');
      setEmailCliente('');
      await carregarProdutos();
      await carregarEncomendas();
    } catch (err: any) {
      setErroCompra(err.response?.data?.mensagem || 'Erro ao concluir encomenda.');
    } finally {
      setLoadingCompra(false);
    }
  };

  const badgeEstado = (estado: EncomendaItem['estado']) => {
    if (estado === 'pronta_levantamento') return { bg: '#FEF3C7', color: '#92400E', label: 'Pronta p/ Levantamento' };
    if (estado === 'entregue') return { bg: '#ECFDF5', color: '#065F46', label: 'Entregue ✓' };
    return { bg: '#EEF2FF', color: '#4338CA', label: 'Confirmada' };
  };

  return (
    <div style={{ maxWidth: '960px', margin: '0 auto', padding: '1.25rem 1rem' }}>
      {/* Header da Loja */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem', gap: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--text-primary)' }}>Loja do Museu</h1>
          <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
            Lembranças e catálogos para levantamento no balcão do museu
          </p>
        </div>

        <button
          onClick={() => setCarrinhoAberto(true)}
          style={{
            position: 'relative',
            width: '44px',
            height: '44px',
            borderRadius: '50%',
            backgroundColor: '#4F46E5',
            color: '#FFFFFF',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
            boxShadow: '0 4px 10px rgba(79, 70, 229, 0.3)',
          }}
        >
          <ShoppingBag size={20} />
          {totalItensCarrinho > 0 && (
            <span
              style={{
                position: 'absolute',
                top: -4,
                right: -4,
                backgroundColor: '#EF4444',
                color: '#FFFFFF',
                borderRadius: '50%',
                width: '20px',
                height: '20px',
                fontSize: '0.7rem',
                fontWeight: 800,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              {totalItensCarrinho}
            </span>
          )}
        </button>
      </div>

      {/* Tabs Catálogo vs Minhas Encomendas */}
      <div style={{ display: 'flex', backgroundColor: 'var(--bg-input)', padding: '4px', borderRadius: '10px', marginBottom: '1.25rem', maxWidth: '380px' }}>
        <button
          onClick={() => setTab('catalogo')}
          style={{
            flex: 1,
            padding: '0.55rem',
            borderRadius: '8px',
            fontSize: '0.84rem',
            fontWeight: 700,
            backgroundColor: tab === 'catalogo' ? 'var(--bg-surface)' : 'transparent',
            color: tab === 'catalogo' ? 'var(--text-primary)' : 'var(--text-secondary)',
            boxShadow: tab === 'catalogo' ? 'var(--card-shadow)' : 'none',
          }}
        >
          Catálogo
        </button>
        <button
          onClick={() => setTab('encomendas')}
          style={{
            flex: 1,
            padding: '0.55rem',
            borderRadius: '8px',
            fontSize: '0.84rem',
            fontWeight: 700,
            backgroundColor: tab === 'encomendas' ? 'var(--bg-surface)' : 'transparent',
            color: tab === 'encomendas' ? 'var(--text-primary)' : 'var(--text-secondary)',
            boxShadow: tab === 'encomendas' ? 'var(--card-shadow)' : 'none',
          }}
        >
          Minhas Encomendas
        </button>
      </div>

      {tab === 'catalogo' ? (
        <>
          {/* Pesquisa e Categoria */}
          <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1.25rem', flexWrap: 'wrap' }}>
            <div
              style={{
                flex: 1,
                minWidth: '200px',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                backgroundColor: 'var(--bg-card)',
                border: '1px solid var(--border-color)',
                borderRadius: '8px',
                padding: '0.55rem 0.85rem',
              }}
            >
              <Search size={16} color="var(--text-muted)" />
              <input
                type="text"
                value={pesquisa}
                onChange={(e) => setPesquisa(e.target.value)}
                placeholder="Pesquisar produtos..."
                style={{ width: '100%', background: 'transparent', border: 'none', outline: 'none', color: 'var(--text-primary)', fontSize: '0.85rem' }}
              />
            </div>

            <select
              value={categoria}
              onChange={(e) => setCategoria(e.target.value)}
              style={{
                padding: '0.55rem 0.85rem',
                borderRadius: '8px',
                border: '1px solid var(--border-color)',
                backgroundColor: 'var(--bg-card)',
                color: 'var(--text-primary)',
                fontSize: '0.85rem',
              }}
            >
              <option value="">Todas as Categorias</option>
              <option value="Livros">Livros</option>
              <option value="Réplicas">Réplicas</option>
              <option value="Acessórios">Acessórios</option>
              <option value="Papelaria">Papelaria</option>
            </select>
          </div>

          {/* Lista de Produtos */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(270px, 1fr))', gap: '1rem' }}>
            {produtos.map((prod) => (
              <div
                key={prod._id}
                style={{
                  backgroundColor: 'var(--bg-card)',
                  border: '1px solid var(--border-color)',
                  borderRadius: '12px',
                  overflow: 'hidden',
                  boxShadow: 'var(--card-shadow)',
                  display: 'flex',
                  flexDirection: 'column',
                }}
              >
                <div style={{ height: '150px', backgroundColor: '#E2E8F0' }}>
                  {prod.imagemUrl ? (
                    <img
                      src={resolveMediaUrl(prod.imagemUrl)}
                      alt={prod.nome}
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                  ) : null}
                </div>
                <div style={{ padding: '1rem', flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                  <div>
                    <span style={{ fontSize: '0.7rem', fontWeight: 700, color: '#4F46E5', textTransform: 'uppercase' }}>
                      {prod.categoria}
                    </span>
                    <h3 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-primary)', margin: '0.2rem 0' }}>
                      {prod.nome}
                    </h3>
                    <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginBottom: '0.75rem' }}>
                      {prod.descricao}
                    </p>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '0.5rem' }}>
                    <div>
                      <div style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--text-primary)' }}>
                        {prod.preco.toFixed(2)} €
                      </div>
                      <div style={{ fontSize: '0.7rem', color: prod.stock > 0 ? '#059669' : '#DC2626', fontWeight: 600 }}>
                        {prod.stock > 0 ? `Stock: ${prod.stock} un.` : 'Esgotado'}
                      </div>
                    </div>

                    <button
                      disabled={prod.stock <= 0}
                      onClick={() => {
                        adicionarAoCarrinho({
                          produtoId: prod._id,
                          nome: prod.nome,
                          preco: prod.preco,
                          imagemUrl: prod.imagemUrl,
                          stock: prod.stock,
                        });
                        setCarrinhoAberto(true);
                      }}
                      style={{
                        padding: '0.5rem 0.9rem',
                        borderRadius: '8px',
                        backgroundColor: prod.stock > 0 ? '#EEF2FF' : '#F1F5F9',
                        color: prod.stock > 0 ? '#4F46E5' : '#94A3B8',
                        fontSize: '0.8rem',
                        fontWeight: 700,
                      }}
                    >
                      {prod.stock > 0 ? '+ Adicionar' : 'Indisponível'}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </>
      ) : (
        /* Tab Minhas Encomendas */
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
          {encomendas.length === 0 ? (
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
              Ainda não realizou nenhuma encomenda nesta sessão.
            </p>
          ) : (
            encomendas.map((enc) => {
              const badge = badgeEstado(enc.estado);
              return (
                <div
                  key={enc._id}
                  style={{
                    backgroundColor: 'var(--bg-card)',
                    border: '1px solid var(--border-color)',
                    borderRadius: '12px',
                    padding: '1.1rem',
                    boxShadow: 'var(--card-shadow)',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.6rem', flexWrap: 'wrap', gap: '0.5rem' }}>
                    <span style={{ fontWeight: 800, fontSize: '0.98rem' }}>{enc.codigo}</span>
                    <span
                      style={{
                        backgroundColor: badge.bg,
                        color: badge.color,
                        padding: '0.25rem 0.65rem',
                        borderRadius: '12px',
                        fontSize: '0.74rem',
                        fontWeight: 700,
                      }}
                    >
                      {badge.label}
                    </span>
                  </div>
                  <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>
                    {enc.itens.map((i, idx) => (
                      <div key={idx}>
                        {i.quantidade}x {i.nome} ({(i.precoUnitario * i.quantidade).toFixed(2)} €)
                      </div>
                    ))}
                  </div>
                  <div style={{ fontSize: '0.95rem', fontWeight: 800, color: 'var(--text-primary)' }}>
                    Total pago (simulado): {enc.total.toFixed(2)} €
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* Bottom Sheet / Drawer do Carrinho */}
      {carrinhoAberto && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(15, 23, 42, 0.55)',
            zIndex: 250,
            display: 'flex',
            alignItems: 'flex-end',
            justifyContent: 'center',
          }}
        >
          <div
            style={{
              backgroundColor: 'var(--bg-surface)',
              width: '100%',
              maxWidth: '520px',
              maxHeight: '88vh',
              overflowY: 'auto',
              borderTopLeftRadius: '20px',
              borderTopRightRadius: '20px',
              padding: '1.5rem',
              boxShadow: '0 -10px 30px rgba(0,0,0,0.25)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h2 style={{ fontSize: '1.15rem', fontWeight: 800 }}>O Seu Carrinho</h2>
              <button onClick={() => setCarrinhoAberto(false)} style={{ background: 'none', color: 'var(--text-muted)' }}>
                <X size={20} />
              </button>
            </div>

            {mensagemCompra && (
              <div
                style={{
                  backgroundColor: '#ECFDF5',
                  color: '#065F46',
                  padding: '0.85rem',
                  borderRadius: '8px',
                  fontSize: '0.84rem',
                  fontWeight: 700,
                  marginBottom: '1rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                }}
              >
                <CheckCircle size={18} />
                <span>{mensagemCompra}</span>
              </div>
            )}

            {erroCompra && (
              <div style={{ backgroundColor: '#FEF2F2', color: '#991B1B', padding: '0.75rem', borderRadius: '8px', fontSize: '0.82rem', marginBottom: '1rem' }}>
                {erroCompra}
              </div>
            )}

            {carrinho.length === 0 ? (
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', padding: '1rem 0' }}>
                O seu carrinho está vazio.
              </p>
            ) : (
              <>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem', marginBottom: '1rem' }}>
                  {carrinho.map((item) => (
                    <div
                      key={item.produtoId}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '0.75rem',
                        borderRadius: '8px',
                        backgroundColor: 'var(--bg-input)',
                        border: '1px solid var(--border-color)',
                        gap: '0.5rem',
                      }}
                    >
                      <div style={{ flex: 1 }}>
                        <div style={{ fontSize: '0.85rem', fontWeight: 700 }}>{item.nome}</div>
                        <div style={{ fontSize: '0.74rem', color: 'var(--text-secondary)' }}>
                          {item.preco.toFixed(2)} € un. (máx: {item.stock})
                        </div>
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                        <button
                          onClick={() => atualizarQuantidade(item.produtoId, item.quantidade - 1)}
                          style={{ width: 26, height: 26, borderRadius: 6, backgroundColor: 'var(--bg-surface)', border: '1px solid var(--border-color)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                        >
                          <Minus size={13} />
                        </button>
                        <span style={{ fontSize: '0.85rem', fontWeight: 700, minWidth: '20px', textAlign: 'center' }}>
                          {item.quantidade}
                        </span>
                        <button
                          onClick={() => atualizarQuantidade(item.produtoId, item.quantidade + 1)}
                          style={{ width: 26, height: 26, borderRadius: 6, backgroundColor: 'var(--bg-surface)', border: '1px solid var(--border-color)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                        >
                          <Plus size={13} />
                        </button>
                      </div>

                      <div style={{ fontWeight: 800, fontSize: '0.86rem', minWidth: '58px', textAlign: 'right' }}>
                        {(item.preco * item.quantidade).toFixed(2)} €
                      </div>

                      <button onClick={() => removerDoCarrinho(item.produtoId)} style={{ background: 'none', color: '#EF4444' }}>
                        <Trash2 size={16} />
                      </button>
                    </div>
                  ))}
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.75rem 0', borderTop: '1px solid var(--border-color)', marginBottom: '1rem' }}>
                  <span style={{ color: 'var(--text-secondary)', fontWeight: 600 }}>Total a Pagar:</span>
                  <span style={{ fontSize: '1.25rem', fontWeight: 800 }}>{totalCarrinho.toFixed(2)} €</span>
                </div>

                <form onSubmit={confirmarEncomenda} style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, marginBottom: '0.25rem' }}>
                      Nome para Levantamento no Museu
                    </label>
                    <input
                      type="text"
                      required
                      value={nomeCliente}
                      onChange={(e) => setNomeCliente(e.target.value)}
                      placeholder="Ex: João Pedro Silva"
                      style={{ width: '100%', padding: '0.6rem 0.8rem', borderRadius: '6px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-input)', color: 'var(--text-primary)' }}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, marginBottom: '0.25rem' }}>
                      E-mail para Comprovativo
                    </label>
                    <input
                      type="email"
                      required
                      value={emailCliente}
                      onChange={(e) => setEmailCliente(e.target.value)}
                      placeholder="joao@exemplo.pt"
                      style={{ width: '100%', padding: '0.6rem 0.8rem', borderRadius: '6px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-input)', color: 'var(--text-primary)' }}
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={loadingCompra}
                    style={{
                      width: '100%',
                      padding: '0.85rem',
                      borderRadius: '10px',
                      backgroundColor: '#10B981',
                      color: '#FFFFFF',
                      fontWeight: 700,
                      fontSize: '0.9rem',
                    }}
                  >
                    {loadingCompra ? 'A processar...' : 'Confirmar Encomenda (Pagamento Simulado)'}
                  </button>
                </form>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
