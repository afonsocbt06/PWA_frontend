import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { X, Zap, ArrowRight, Search } from 'lucide-react';

interface PontoResumo {
  _id: string;
  titulo: string;
  autor: string;
  codigoQR: string;
  sala?: { nome: string };
}

export const ScannerQR: React.FC = () => {
  const navigate = useNavigate();
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [lanternaAtiva, setLanternaAtiva] = useState(false);
  const [cameraAtiva, setCameraAtiva] = useState(false);
  const [codigoManual, setCodigoManual] = useState('');
  const [pontoDetetado, setPontoDetetado] = useState<PontoResumo | null>(null);
  const [pontosPublicados, setPontosPublicados] = useState<PontoResumo[]>([]);
  const [erro, setErro] = useState<string | null>(null);

  useEffect(() => {
    api.get('/pontos', { params: { limit: 6 } }).then((res) => {
      const lista = res.data.dados || [];
      setPontosPublicados(lista);
      if (lista.length > 0) setPontoDetetado(lista[0]);
    });
  }, []);

  useEffect(() => {
    let stream: MediaStream | null = null;
    let scanTimer: any = null;

    const iniciarCamara = async () => {
      try {
        if (!navigator.mediaDevices?.getUserMedia) return;
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          setCameraAtiva(true);
        }

        if ('BarcodeDetector' in window) {
          const detector = new (window as any).BarcodeDetector({ formats: ['qr_code'] });
          scanTimer = setInterval(async () => {
            if (!videoRef.current || videoRef.current.readyState !== 4) return;
            try {
              const codes = await detector.detect(videoRef.current);
              if (codes.length > 0) {
                const raw = codes[0].rawValue as string;
                const match = raw.match(/\/obra\/([^/?#]+)/);
                const code = match ? match[1] : raw;
                procurarPorCodigo(code);
              }
            } catch {
              // ignore frame errors
            }
          }, 700);
        }
      } catch {
        setCameraAtiva(false);
      }
    };

    iniciarCamara();

    return () => {
      if (scanTimer) clearInterval(scanTimer);
      if (stream) stream.getTracks().forEach((t) => t.stop());
    };
  }, []);

  const procurarPorCodigo = async (codigo: string) => {
    setErro(null);
    try {
      const res = await api.get(`/pontos/${codigo.trim()}`);
      setPontoDetetado(res.data);
    } catch {
      setErro(`Nenhum ponto publicado encontrado para o código "${codigo}".`);
    }
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: '#0B0F19',
        color: '#FFFFFF',
        zIndex: 200,
        display: 'flex',
        flexDirection: 'column',
        overflowY: 'auto',
      }}
    >
      <div style={{ padding: '1rem 1.25rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <button
          onClick={() => navigate('/')}
          style={{
            width: '40px',
            height: '40px',
            borderRadius: '50%',
            backgroundColor: '#1E293B',
            color: '#FFFFFF',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <X size={20} />
        </button>

        <span style={{ fontSize: '1rem', fontWeight: 700 }}>Leitor de QR Code</span>

        <button
          onClick={() => setLanternaAtiva(!lanternaAtiva)}
          style={{
            width: '40px',
            height: '40px',
            borderRadius: '50%',
            backgroundColor: lanternaAtiva ? '#F59E0B' : '#1E293B',
            color: '#FFFFFF',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Zap size={18} />
        </button>
      </div>

      {/* Área da Câmara / Mira */}
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '0.5rem 1rem' }}>
        <div
          style={{
            width: '230px',
            height: '230px',
            borderRadius: '24px',
            border: '2px solid rgba(99, 102, 241, 0.4)',
            position: 'relative',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            overflow: 'hidden',
            boxShadow: '0 0 40px rgba(79, 70, 229, 0.25)',
            backgroundColor: '#0F172A',
          }}
        >
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              opacity: cameraAtiva ? 1 : 0,
            }}
          />

          <div style={{ position: 'absolute', top: 0, left: 0, width: 26, height: 26, borderTop: '4px solid #6366F1', borderLeft: '4px solid #6366F1', borderTopLeftRadius: 18 }} />
          <div style={{ position: 'absolute', top: 0, right: 0, width: 26, height: 26, borderTop: '4px solid #6366F1', borderRight: '4px solid #6366F1', borderTopRightRadius: 18 }} />
          <div style={{ position: 'absolute', bottom: 0, left: 0, width: 26, height: 26, borderBottom: '4px solid #6366F1', borderLeft: '4px solid #6366F1', borderBottomLeftRadius: 18 }} />
          <div style={{ position: 'absolute', bottom: 0, right: 0, width: 26, height: 26, borderBottom: '4px solid #6366F1', borderRight: '4px solid #6366F1', borderBottomRightRadius: 18 }} />

          <div
            style={{
              position: 'absolute',
              top: '50%',
              left: 12,
              right: 12,
              height: '2px',
              backgroundColor: '#818CF8',
              boxShadow: '0 0 12px #6366F1',
            }}
          />

          {!cameraAtiva && (
            <span style={{ fontSize: '0.78rem', color: '#94A3B8', textAlign: 'center', padding: '1rem', zIndex: 2 }}>
              Aponte a câmara ou insira o código QR abaixo
            </span>
          )}
        </div>

        {/* Entrada manual / Simulação rápida */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (codigoManual.trim()) procurarPorCodigo(codigoManual);
          }}
          style={{
            display: 'flex',
            gap: '0.5rem',
            marginTop: '1rem',
            width: '100%',
            maxWidth: '350px',
          }}
        >
          <input
            type="text"
            value={codigoManual}
            onChange={(e) => setCodigoManual(e.target.value)}
            placeholder="Ex: QR-PNT-01"
            style={{
              flex: 1,
              padding: '0.6rem 0.85rem',
              borderRadius: '8px',
              border: '1px solid #334155',
              backgroundColor: '#1E293B',
              color: '#FFFFFF',
              fontSize: '0.85rem',
            }}
          />
          <button
            type="submit"
            style={{
              padding: '0.6rem 0.9rem',
              borderRadius: '8px',
              backgroundColor: '#4F46E5',
              color: '#FFFFFF',
              fontWeight: 700,
              fontSize: '0.82rem',
              display: 'flex',
              alignItems: 'center',
              gap: '0.3rem',
            }}
          >
            <Search size={15} /> Ler
          </button>
        </form>

        {/* Atalhos rápidos de placas QR */}
        {pontosPublicados.length > 0 && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', justifyContent: 'center', marginTop: '0.75rem', maxWidth: '360px' }}>
            {pontosPublicados.slice(0, 4).map((p) => (
              <button
                key={p._id}
                onClick={() => procurarPorCodigo(p.codigoQR)}
                style={{
                  padding: '0.25rem 0.55rem',
                  borderRadius: '6px',
                  backgroundColor: '#1E293B',
                  border: '1px solid #334155',
                  color: '#CBD5E1',
                  fontSize: '0.72rem',
                  fontWeight: 600,
                }}
              >
                {p.codigoQR}
              </button>
            ))}
          </div>
        )}

        {erro && <p style={{ color: '#F87171', fontSize: '0.8rem', marginTop: '0.6rem' }}>{erro}</p>}
      </div>

      {/* Cartão do Ponto Detetado */}
      {pontoDetetado && (
        <div style={{ padding: '1rem 1.25rem 1.75rem 1.25rem', maxWidth: '420px', width: '100%', margin: 'auto auto 0 auto' }}>
          <div
            style={{
              backgroundColor: '#1E293B',
              borderRadius: '16px',
              padding: '1.15rem',
              border: '1px solid #334155',
              boxShadow: '0 10px 25px rgba(0,0,0,0.4)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.65rem' }}>
              <div
                style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: '8px',
                  backgroundColor: '#4F46E5',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '1.2rem',
                }}
              >
                🖼️
              </div>
              <div>
                <span style={{ display: 'block', fontSize: '0.7rem', fontWeight: 800, color: '#34D399' }}>
                  CÓDIGO QR: {pontoDetetado.codigoQR}
                </span>
                <span style={{ display: 'block', fontSize: '0.96rem', fontWeight: 700, color: '#FFFFFF' }}>
                  {pontoDetetado.titulo}
                </span>
              </div>
            </div>

            <p style={{ fontSize: '0.78rem', color: '#94A3B8', marginBottom: '0.9rem' }}>
              {pontoDetetado.sala?.nome || 'Museu'} • {pontoDetetado.autor}
            </p>

            <button
              onClick={() => navigate(`/obra/${pontoDetetado.codigoQR}`)}
              style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.5rem',
                backgroundColor: '#4F46E5',
                color: '#FFFFFF',
                padding: '0.75rem',
                borderRadius: '8px',
                fontSize: '0.88rem',
                fontWeight: 700,
              }}
            >
              <span>Abrir Guia desta Obra</span>
              <ArrowRight size={16} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
