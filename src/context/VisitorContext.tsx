import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { api } from '../services/api';

export interface ProgressoPercurso {
  percursoId: string;
  nome: string;
  totalPontos: number;
  visitados: number;
  percentagem: number;
  concluido: boolean;
  distincaoVirtual: { titulo: string; descricao: string };
}

export interface VisitorResumo {
  codigoSessao: string;
  pontosVisitados: { pontoId: string; visitadoEm: string }[];
  desafiosRespondidos: {
    desafioId: string;
    respostaEscolhida: number;
    correta: boolean;
    pontosGanhos: number;
  }[];
  pontuacaoTotal: number;
  distincoesConquistadas: { percursoId: string; titulo: string; conquistadaEm: string }[];
  progressoPercursos: ProgressoPercurso[];
}

export interface PerfilVisitante {
  nome: string;
  email: string;
}

export interface CartItem {
  produtoId: string;
  nome: string;
  preco: number;
  imagemUrl: string;
  stock: number;
  quantidade: number;
}

interface VisitorContextType {
  codigoSessao: string | null;
  perfilVisitante: PerfilVisitante | null;
  guardarPerfil: (nome: string, email: string) => Promise<void>;
  resumo: VisitorResumo | null;
  recarregarResumo: () => Promise<void>;
  carrinho: CartItem[];
  adicionarAoCarrinho: (produto: Omit<CartItem, 'quantidade'>) => void;
  atualizarQuantidade: (produtoId: string, quantidade: number) => void;
  removerDoCarrinho: (produtoId: string) => void;
  limparCarrinho: () => void;
  totalCarrinho: number;
  totalItensCarrinho: number;
}

const VisitorContext = createContext<VisitorContextType | undefined>(undefined);

const lerPerfilGuardado = (): PerfilVisitante | null => {
  try {
    const guardado = localStorage.getItem('museu_visit_profile');
    if (!guardado) return null;
    const dados = JSON.parse(guardado);
    if (!dados?.nome || !dados?.email) return null;
    return { nome: String(dados.nome), email: String(dados.email) };
  } catch {
    return null;
  }
};

export const VisitorProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [codigoSessao, setCodigoSessao] = useState<string | null>(() =>
    localStorage.getItem('museu_visit_code')
  );
  const [perfilVisitante, setPerfilVisitante] = useState<PerfilVisitante | null>(lerPerfilGuardado);
  const [resumo, setResumo] = useState<VisitorResumo | null>(null);
  const [carrinho, setCarrinho] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem('museu_cart');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem('museu_cart', JSON.stringify(carrinho));
  }, [carrinho]);

  const iniciarNovaSessao = useCallback(async () => {
    try {
      const res = await api.post('/visita/iniciar');
      const code = res.data.codigoSessao;
      localStorage.setItem('museu_visit_code', code);
      setCodigoSessao(code);
      return code;
    } catch {
      return null;
    }
  }, []);

  const guardarPerfil = useCallback(
    async (nome: string, email: string) => {
      const perfil = { nome: nome.trim(), email: email.trim().toLowerCase() };
      localStorage.setItem('museu_visit_profile', JSON.stringify(perfil));
      setPerfilVisitante(perfil);

      if (!localStorage.getItem('museu_visit_code')) {
        await iniciarNovaSessao();
      }
    },
    [iniciarNovaSessao]
  );

  useEffect(() => {
    if (!codigoSessao || !perfilVisitante) return;

    api.put('/visita/perfil', perfilVisitante).catch(async (err) => {
      if (err.response?.status === 401) {
        const codigo = await iniciarNovaSessao();
        if (codigo) {
          api.put('/visita/perfil', perfilVisitante).catch(() => {});
        }
      }
    });
  }, [codigoSessao, perfilVisitante, iniciarNovaSessao]);

  const recarregarResumo = useCallback(async () => {
    try {
      let code = localStorage.getItem('museu_visit_code');
      if (!code) {
        code = await iniciarNovaSessao();
      }
      if (!code) return;
      const res = await api.get('/visita/resumo');
      setResumo(res.data);
    } catch (err: any) {
      if (err.response?.status === 401) {
        const newCode = await iniciarNovaSessao();
        if (newCode) {
          const res = await api.get('/visita/resumo');
          setResumo(res.data);
        }
      }
    }
  }, [iniciarNovaSessao]);

  useEffect(() => {
    recarregarResumo();
  }, [recarregarResumo]);

  const adicionarAoCarrinho = (produto: Omit<CartItem, 'quantidade'>) => {
    setCarrinho((prev) => {
      const existente = prev.find((i) => i.produtoId === produto.produtoId);
      if (existente) {
        const novaQtd = Math.min(produto.stock, existente.quantidade + 1);
        return prev.map((i) => (i.produtoId === produto.produtoId ? { ...i, quantidade: novaQtd } : i));
      }
      if (produto.stock < 1) return prev;
      return [...prev, { ...produto, quantidade: 1 }];
    });
  };

  const atualizarQuantidade = (produtoId: string, quantidade: number) => {
    if (quantidade <= 0) {
      removerDoCarrinho(produtoId);
      return;
    }
    setCarrinho((prev) =>
      prev.map((i) =>
        i.produtoId === produtoId ? { ...i, quantidade: Math.min(i.stock, quantidade) } : i
      )
    );
  };

  const removerDoCarrinho = (produtoId: string) => {
    setCarrinho((prev) => prev.filter((i) => i.produtoId !== produtoId));
  };

  const limparCarrinho = () => setCarrinho([]);

  const totalCarrinho = carrinho.reduce((acc, item) => acc + item.preco * item.quantidade, 0);
  const totalItensCarrinho = carrinho.reduce((acc, item) => acc + item.quantidade, 0);

  return (
    <VisitorContext.Provider
      value={{
        codigoSessao,
        perfilVisitante,
        guardarPerfil,
        resumo,
        recarregarResumo,
        carrinho,
        adicionarAoCarrinho,
        atualizarQuantidade,
        removerDoCarrinho,
        limparCarrinho,
        totalCarrinho,
        totalItensCarrinho,
      }}
    >
      {children}
    </VisitorContext.Provider>
  );
};

export const useVisitor = (): VisitorContextType => {
  const ctx = useContext(VisitorContext);
  if (!ctx) throw new Error('useVisitor deve ser utilizado dentro de VisitorProvider');
  return ctx;
};
