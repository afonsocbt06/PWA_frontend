import React, { createContext, useContext, useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { useAuth } from './AuthContext';
import { useVisitor } from './VisitorContext';
import { Bell, X } from 'lucide-react';

interface NotifItem {
  _id: string;
  tipo: string;
  titulo: string;
  mensagem: string;
  link?: string;
}

const NotificationContext = createContext<{}>({});

export const NotificationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const { codigoSessao } = useVisitor();
  const navigate = useNavigate();
  const [toasts, setToasts] = useState<NotifItem[]>([]);
  const seenIds = useRef<Set<string>>(new Set());

  useEffect(() => {
    const fetchNotifs = async () => {
      try {
        if (user) {
          const res = await api.get('/notificacoes/equipa');
          const novas = (res.data as NotifItem[]).filter((n) => !seenIds.current.has(n._id));
          if (novas.length > 0) {
            novas.forEach((n) => seenIds.current.add(n._id));
            setToasts((prev) => [...novas, ...prev].slice(0, 4));
          }
        } else if (codigoSessao) {
          const res = await api.get('/notificacoes/visitante');
          const novas = (res.data as NotifItem[]).filter((n) => !seenIds.current.has(n._id));
          if (novas.length > 0) {
            novas.forEach((n) => seenIds.current.add(n._id));
            setToasts((prev) => [...novas, ...prev].slice(0, 4));
          }
        }
      } catch {
        // Ignora falhas silenciosas de polling
      }
    };

    fetchNotifs();
    const interval = setInterval(fetchNotifs, 5000);
    return () => clearInterval(interval);
  }, [user, codigoSessao]);

  const dispensar = async (notif: NotifItem) => {
    setToasts((prev) => prev.filter((t) => t._id !== notif._id));
    try {
      if (user) {
        await api.patch(`/notificacoes/equipa/${notif._id}/lida`);
      } else {
        await api.patch(`/notificacoes/visitante/${notif._id}/lida`);
      }
    } catch {
      // ignore
    }
  };

  const abrir = async (notif: NotifItem) => {
    await dispensar(notif);
    if (notif.link) navigate(notif.link);
  };

  return (
    <NotificationContext.Provider value={{}}>
      {children}
      {toasts.length > 0 && (
        <div
          style={{
            position: 'fixed',
            bottom: '76px',
            right: '16px',
            zIndex: 300,
            display: 'flex',
            flexDirection: 'column',
            gap: '0.6rem',
            maxWidth: '340px',
            width: 'calc(100vw - 32px)',
          }}
        >
          {toasts.map((t) => (
            <div
              key={t._id}
              style={{
                backgroundColor: '#0F172A',
                color: '#FFFFFF',
                borderRadius: '12px',
                padding: '0.85rem 1rem',
                boxShadow: '0 10px 25px rgba(0,0,0,0.35)',
                border: '1px solid #334155',
                display: 'flex',
                alignItems: 'flex-start',
                gap: '0.7rem',
              }}
            >
              <Bell size={18} color="#34D399" style={{ flexShrink: 0, marginTop: '2px' }} />
              <div style={{ flex: 1, cursor: t.link ? 'pointer' : 'default' }} onClick={() => abrir(t)}>
                <div style={{ fontSize: '0.82rem', fontWeight: 700 }}>{t.titulo}</div>
                <div style={{ fontSize: '0.75rem', color: '#CBD5E1', marginTop: '2px' }}>{t.mensagem}</div>
                {t.link && (
                  <span style={{ display: 'inline-block', marginTop: '4px', fontSize: '0.72rem', color: '#818CF8', fontWeight: 700 }}>
                    Abrir agora →
                  </span>
                )}
              </div>
              <button
                onClick={() => dispensar(t)}
                style={{ background: 'none', color: '#94A3B8', padding: '2px' }}
                aria-label="Fechar notificação"
              >
                <X size={15} />
              </button>
            </div>
          ))}
        </div>
      )}
    </NotificationContext.Provider>
  );
};

export const useNotifications = () => useContext(NotificationContext);
