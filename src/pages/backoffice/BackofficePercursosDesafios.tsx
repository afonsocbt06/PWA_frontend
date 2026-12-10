import React, { useEffect, useState } from 'react';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { BackofficeLayout } from '../../components/BackofficeLayout';
import { ArrowUp, ArrowDown, Trash2, Edit3 } from 'lucide-react';

export const BackofficePercursosDesafios: React.FC = () => {
  const { user } = useAuth();
  const podePublicar = user?.perfil === 'Administrador' || user?.perfil === 'Gestor';

  const [percursos, setPercursos] = useState<any[]>([]);
  const [pontos, setPontos] = useState<any[]>([]);
  const [desafios, setDesafios] = useState<any[]>([]);

  const [rEditId, setREditId] = useState<string | null>(null);
  const [rNome, setRNome] = useState('');
  const [rDesc, setRDesc] = useState('');
  const [rDuracao, setRDuracao] = useState(30);
  const [rPontos, setRPontos] = useState<string[]>([]);
  const [rDistincao, setRDistincao] = useState('Explorador do Museu');
  const [rEstado, setREstado] = useState<'Publicado' | 'Rascunho'>('Rascunho');

  const [dEditId, setDEditId] = useState<string | null>(null);
  const [dPontoId, setDPontoId] = useState('');
  const [dPergunta, setDPergunta] = useState('');
  const [dOpcoes, setDOpcoes] = useState(['', '', '']);
  const [dCorreta, setDCorreta] = useState(0);
  const [dXP, setDXP] = useState(50);
  const [dEstado, setDEstado] = useState<'Publicado' | 'Rascunho'>('Rascunho');

  const carregar = async () => {
    const [pRes, ptRes, dRes] = await Promise.all([
      api.get('/percursos', { params: { limit: 100 } }),
      api.get('/pontos', { params: { limit: 100 } }),
      api.get('/desafios', { params: { limit: 100 } }),
    ]);
    setPercursos(pRes.data.dados || []);
    const pts = ptRes.data.dados || [];
    setPontos(pts);
    if (pts.length > 0 && !dPontoId) setDPontoId(pts[0]._id);
    setDesafios(dRes.data.dados || []);
  };

  useEffect(() => {
    carregar();
  }, []);

  const togglePontoRota = (id: string) => {
    setRPontos((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const moverPontoRota = (idx: number, dir: -1 | 1) => {
    const t = idx + dir;
    if (t < 0 || t >= rPontos.length) return;
    const novo = [...rPontos];
    [novo[idx], novo[t]] = [novo[t], novo[idx]];
    setRPontos(novo);
  };

  const limparFormPercurso = () => {
    setREditId(null);
    setRNome('');
    setRDesc('');
    setRDuracao(30);
    setRPontos([]);
    setRDistincao('Explorador do Museu');
    setREstado('Rascunho');
  };

  const abrirEditarPercurso = (p: any) => {
    setREditId(p._id);
    setRNome(p.nome);
    setRDesc(p.descricao);
    setRDuracao(p.duracaoEstimada);
    setRPontos((p.pontos || []).map((pt: any) => pt._id || pt));
    setRDistincao(p.distincaoVirtual?.titulo || 'Explorador do Museu');
    setREstado(p.estado);
  };

  const guardarPercurso = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      nome: rNome,
      descricao: rDesc,
      duracaoEstimada: Number(rDuracao),
      pontos: rPontos,
      distincaoVirtual: { titulo: rDistincao, descricao: `Concluiu ${rNome}` },
      estado: podePublicar ? rEstado : 'Rascunho',
    };
    if (rEditId) {
      await api.put(`/percursos/${rEditId}`, payload);
    } else {
      await api.post('/percursos', payload);
    }
    limparFormPercurso();
    carregar();
  };

  const alternarPercurso = async (p: any) => {
    const novo = p.estado === 'Publicado' ? 'Rascunho' : 'Publicado';
    if (!confirm(`Alterar o estado do percurso "${p.nome}" para ${novo}?`)) return;
    await api.put(`/percursos/${p._id}`, { estado: novo });
    carregar();
  };

  const removerPercurso = async (p: any) => {
    if (!confirm(`Remover o percurso "${p.nome}"? Esta ação não pode ser revertida.`)) return;
    await api.delete(`/percursos/${p._id}`);
    if (rEditId === p._id) limparFormPercurso();
    carregar();
  };

  const limparFormDesafio = () => {
    setDEditId(null);
    setDPergunta('');
    setDOpcoes(['', '', '']);
    setDCorreta(0);
    setDXP(50);
    setDEstado('Rascunho');
  };

  const abrirEditarDesafio = (d: any) => {
    setDEditId(d._id);
    setDPontoId(d.pontoId?._id || d.pontoId || '');
    setDPergunta(d.pergunta);
    setDOpcoes(d.opcoes || ['', '']);
    setDCorreta(d.respostaCorreta || 0);
    setDXP(d.pontuacao || 50);
    setDEstado(d.estado);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const guardarDesafio = async (e: React.FormEvent) => {
    e.preventDefault();
    const validas = dOpcoes.filter((o) => o.trim() !== '');
    const payload = {
      pontoId: dPontoId,
      pergunta: dPergunta,
      opcoes: validas,
      respostaCorreta: Math.min(dCorreta, validas.length - 1),
      pontuacao: Number(dXP),
      estado: podePublicar ? dEstado : 'Rascunho',
    };
    try {
      if (dEditId) {
        await api.put(`/desafios/${dEditId}`, payload);
      } else {
        await api.post('/desafios', payload);
      }
      limparFormDesafio();
      carregar();
    } catch (err: any) {
      alert(err.response?.data?.mensagem || 'Não foi possível guardar o desafio.');
    }
  };

  const alternarDesafio = async (d: any) => {
    const novo = d.estado === 'Publicado' ? 'Rascunho' : 'Publicado';
    if (!confirm(`Alterar o estado do desafio para ${novo}?`)) return;
    await api.put(`/desafios/${d._id}`, { estado: novo });
    carregar();
  };

  const removerDesafio = async (d: any) => {
    if (!confirm('Remover este desafio? Esta ação não pode ser revertida.')) return;
    await api.delete(`/desafios/${d._id}`);
    if (dEditId === d._id) limparFormDesafio();
    carregar();
  };

  return (
    <BackofficeLayout title="Percursos Temáticos & Desafios" breadcrumb="Backoffice / Gamificação">
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '1.5rem', alignItems: 'start' }}>
        {/* Percursos */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <form onSubmit={guardarPercurso} style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '12px', padding: '1.3rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <h2 style={{ fontSize: '1.05rem', fontWeight: 800 }}>{rEditId ? 'Editar Percurso' : 'Criar Novo Percurso'}</h2>
            <input placeholder="Nome do Percurso" value={rNome} onChange={(e) => setRNome(e.target.value)} required style={{ padding: '0.6rem', borderRadius: '6px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-input)', color: 'var(--text-primary)' }} />
            <textarea placeholder="Descrição" value={rDesc} onChange={(e) => setRDesc(e.target.value)} required rows={2} style={{ padding: '0.6rem', borderRadius: '6px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-input)', color: 'var(--text-primary)' }} />
            <div style={{ display: 'flex', gap: '0.6rem' }}>
              <input type="number" min={1} placeholder="Duração (min)" value={rDuracao} onChange={(e) => setRDuracao(Number(e.target.value))} required style={{ width: '130px', padding: '0.6rem', borderRadius: '6px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-input)', color: 'var(--text-primary)' }} />
              <input placeholder="Distinção Virtual" value={rDistincao} onChange={(e) => setRDistincao(e.target.value)} style={{ flex: 1, padding: '0.6rem', borderRadius: '6px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-input)', color: 'var(--text-primary)' }} />
            </div>

            <div style={{ fontSize: '0.78rem', fontWeight: 700 }}>Selecionar e Ordenar Pontos ({rPontos.length}):</div>
            <div style={{ maxHeight: '140px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
              {pontos.map((pt) => (
                <label key={pt._id} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.8rem', cursor: 'pointer' }}>
                  <input type="checkbox" checked={rPontos.includes(pt._id)} onChange={() => togglePontoRota(pt._id)} />
                  <span>{pt.titulo}</span>
                </label>
              ))}
            </div>

            {rPontos.length > 0 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem', padding: '0.5rem', backgroundColor: 'var(--bg-input)', borderRadius: '8px' }}>
                {rPontos.map((pid, idx) => {
                  const pt = pontos.find((x) => x._id === pid);
                  return (
                    <div key={pid} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.76rem' }}>
                      <span>{idx + 1}. {pt?.titulo}</span>
                      <div style={{ display: 'flex', gap: '4px' }}>
                        <button type="button" onClick={() => moverPontoRota(idx, -1)}><ArrowUp size={13} /></button>
                        <button type="button" onClick={() => moverPontoRota(idx, 1)}><ArrowDown size={13} /></button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {podePublicar && (
              <select value={rEstado} onChange={(e) => setREstado(e.target.value as any)} style={{ padding: '0.6rem', borderRadius: '6px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-input)', color: 'var(--text-primary)' }}>
                <option value="Rascunho">Rascunho</option>
                <option value="Publicado">Publicado</option>
              </select>
            )}
            <div style={{ display: 'flex', gap: '0.6rem' }}>
              {rEditId && (
                <button type="button" onClick={limparFormPercurso} style={{ flex: 1, padding: '0.7rem', borderRadius: '8px', backgroundColor: 'var(--bg-input)', color: 'var(--text-primary)', fontWeight: 700 }}>
                  Cancelar
                </button>
              )}
              <button type="submit" style={{ flex: 1, backgroundColor: '#4F46E5', color: '#FFFFFF', padding: '0.7rem', borderRadius: '8px', fontWeight: 700 }}>
                {rEditId ? 'Guardar Alterações' : 'Guardar Percurso'}
              </button>
            </div>
          </form>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
            {percursos.map((p) => (
              <div key={p._id} style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '10px', padding: '0.9rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
                <div>
                  <div style={{ fontWeight: 700, fontSize: '0.92rem' }}>{p.nome}</div>
                  <div style={{ fontSize: '0.74rem', color: 'var(--text-secondary)' }}>{p.duracaoEstimada} min • {p.pontos?.length || 0} pontos • 🎖️ {p.distincaoVirtual?.titulo}</div>
                </div>
                <div style={{ display: 'flex', gap: '0.4rem' }}>
                  {podePublicar && (
                    <button onClick={() => alternarPercurso(p)} style={{ padding: '0.3rem 0.6rem', borderRadius: '6px', fontSize: '0.72rem', fontWeight: 700, backgroundColor: p.estado === 'Publicado' ? '#ECFDF5' : '#FEF3C7', color: p.estado === 'Publicado' ? '#059669' : '#D97706' }}>
                      {p.estado}
                    </button>
                  )}
                  <button
                    onClick={() => abrirEditarPercurso(p)}
                    disabled={!podePublicar && p.estado === 'Publicado'}
                    title={!podePublicar && p.estado === 'Publicado' ? 'Só Gestores ou Administradores podem editar percursos publicados.' : 'Editar percurso'}
                    style={{ padding: '0.3rem', borderRadius: '6px', backgroundColor: '#EEF2FF', color: '#4F46E5', opacity: !podePublicar && p.estado === 'Publicado' ? 0.45 : 1 }}
                  >
                    <Edit3 size={14} />
                  </button>
                  {podePublicar && (
                    <button onClick={() => removerPercurso(p)} title="Remover percurso" style={{ padding: '0.3rem', borderRadius: '6px', backgroundColor: '#FEE2E2', color: '#DC2626' }}>
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Desafios */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <form onSubmit={guardarDesafio} style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '12px', padding: '1.3rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <h2 style={{ fontSize: '1.05rem', fontWeight: 800 }}>{dEditId ? 'Editar Desafio' : 'Criar Desafio (Escolha Múltipla)'}</h2>
            <select value={dPontoId} onChange={(e) => setDPontoId(e.target.value)} style={{ padding: '0.6rem', borderRadius: '6px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-input)', color: 'var(--text-primary)' }}>
              {pontos.map((pt) => (
                <option key={pt._id} value={pt._id}>{pt.titulo}</option>
              ))}
            </select>
            <input placeholder="Enunciado da Pergunta" value={dPergunta} onChange={(e) => setDPergunta(e.target.value)} required style={{ padding: '0.6rem', borderRadius: '6px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-input)', color: 'var(--text-primary)' }} />

            <div style={{ fontSize: '0.78rem', fontWeight: 700 }}>Opções (2 a 4) &amp; Selecione a Correta:</div>
            {dOpcoes.map((op, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <input type="radio" name="correta" checked={dCorreta === i} onChange={() => setDCorreta(i)} />
                <input
                  placeholder={`Opção ${i + 1}`}
                  value={op}
                  required={i < 2}
                  onChange={(e) => {
                    const copy = [...dOpcoes];
                    copy[i] = e.target.value;
                    setDOpcoes(copy);
                  }}
                  style={{ flex: 1, padding: '0.55rem', borderRadius: '6px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-input)', color: 'var(--text-primary)' }}
                />
                {dOpcoes.length > 2 && (
                  <button
                    type="button"
                    onClick={() => {
                      setDOpcoes(dOpcoes.filter((_, idx) => idx !== i));
                      setDCorreta((prev) => (prev >= i && prev > 0 ? prev - 1 : prev));
                    }}
                    title="Remover opção"
                    style={{ padding: '0.3rem', borderRadius: '6px', backgroundColor: '#FEE2E2', color: '#DC2626' }}
                  >
                    <Trash2 size={14} />
                  </button>
                )}
              </div>
            ))}
            {dOpcoes.length < 4 && (
              <button type="button" onClick={() => setDOpcoes([...dOpcoes, ''])} style={{ alignSelf: 'flex-start', background: 'none', color: '#4F46E5', fontSize: '0.76rem', fontWeight: 700 }}>
                + Adicionar opção
              </button>
            )}

            <input type="number" min={5} placeholder="Pontuação XP" value={dXP} onChange={(e) => setDXP(Number(e.target.value))} required style={{ padding: '0.6rem', borderRadius: '6px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-input)', color: 'var(--text-primary)' }} />
            {podePublicar && (
              <select value={dEstado} onChange={(e) => setDEstado(e.target.value as any)} style={{ padding: '0.6rem', borderRadius: '6px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-input)', color: 'var(--text-primary)' }}>
                <option value="Rascunho">Rascunho</option>
                <option value="Publicado">Publicado</option>
              </select>
            )}
            <div style={{ display: 'flex', gap: '0.6rem' }}>
              {dEditId && (
                <button type="button" onClick={limparFormDesafio} style={{ flex: 1, padding: '0.7rem', borderRadius: '8px', backgroundColor: 'var(--bg-input)', color: 'var(--text-primary)', fontWeight: 700 }}>
                  Cancelar
                </button>
              )}
              <button type="submit" style={{ flex: 1, backgroundColor: '#4F46E5', color: '#FFFFFF', padding: '0.7rem', borderRadius: '8px', fontWeight: 700 }}>
                {dEditId ? 'Guardar Alterações' : 'Guardar Desafio'}
              </button>
            </div>
          </form>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
            {desafios.map((d) => (
              <div key={d._id} style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '10px', padding: '0.9rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
                <div>
                  <div style={{ fontWeight: 700, fontSize: '0.88rem' }}>{d.pergunta}</div>
                  <div style={{ fontSize: '0.74rem', color: 'var(--text-secondary)' }}>
                    Ponto: {d.pontoId?.titulo || '-'} • {d.pontuacao} XP • Correta: Opção {d.respostaCorreta + 1}
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '0.4rem' }}>
                  {podePublicar && (
                    <button onClick={() => alternarDesafio(d)} style={{ padding: '0.3rem 0.6rem', borderRadius: '6px', fontSize: '0.72rem', fontWeight: 700, backgroundColor: d.estado === 'Publicado' ? '#ECFDF5' : '#FEF3C7', color: d.estado === 'Publicado' ? '#059669' : '#D97706' }}>
                      {d.estado}
                    </button>
                  )}
                  <button
                    onClick={() => abrirEditarDesafio(d)}
                    disabled={!podePublicar && d.estado === 'Publicado'}
                    title={!podePublicar && d.estado === 'Publicado' ? 'Só Gestores ou Administradores podem editar desafios publicados.' : 'Editar desafio'}
                    style={{ padding: '0.3rem', borderRadius: '6px', backgroundColor: '#EEF2FF', color: '#4F46E5', opacity: !podePublicar && d.estado === 'Publicado' ? 0.45 : 1 }}
                  >
                    <Edit3 size={14} />
                  </button>
                  {podePublicar && (
                    <button onClick={() => removerDesafio(d)} title="Remover desafio" style={{ padding: '0.3rem', borderRadius: '6px', backgroundColor: '#FEE2E2', color: '#DC2626' }}>
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </BackofficeLayout>
  );
};
