import React, { createContext, useContext, useState, useEffect } from 'react';
import { api } from '../services/api';

export type UserRole = 'Administrador' | 'Gestor' | 'Utilizador';

export interface UserData {
  id: string;
  nome: string;
  username: string;
  email: string;
  perfil: UserRole;
  fotoUrl?: string;
}

interface AuthContextType {
  user: UserData | null;
  token: string | null;
  isLoading: boolean;
  login: (token: string, user: UserData) => void;
  logout: () => void;
  carregarPerfil: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserData | null>(null);
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('museu_token'));
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const carregarPerfil = async () => {
    const savedToken = localStorage.getItem('museu_token');
    if (!savedToken) {
      setUser(null);
      setIsLoading(false);
      return;
    }

    try {
      const res = await api.get('/auth/me');
      setUser(res.data);
    } catch (error) {
      console.warn('Sessão expirada ou inválida:', error);
      logout();
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    carregarPerfil();
  }, []);

  useEffect(() => {
    const terminarSessao = () => {
      setToken(null);
      setUser(null);
    };
    window.addEventListener('museu:sessao-expirada', terminarSessao);
    return () => window.removeEventListener('museu:sessao-expirada', terminarSessao);
  }, []);

  const login = (novoToken: string, dadosUtilizador: UserData) => {
    localStorage.setItem('museu_token', novoToken);
    setToken(novoToken);
    setUser(dadosUtilizador);
  };

  const logout = () => {
    localStorage.removeItem('museu_token');
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, token, isLoading, login, logout, carregarPerfil }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth deve ser utilizado dentro de um AuthProvider');
  }
  return context;
};
