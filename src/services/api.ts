import axios from 'axios';

export const API_URL = import.meta.env.VITE_API_URL || '/api';
export const SERVER_URL = API_URL.replace(/\/api$/, '');

export const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('museu_token');
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  const visitorCode = localStorage.getItem('museu_visit_code');
  if (visitorCode && config.headers) {
    config.headers['x-visitor-session'] = visitorCode;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const mensagem = String(error.response?.data?.mensagem || '');
    const url = String(error.config?.url || '');
    const token = localStorage.getItem('museu_token');

    if (
      error.response?.status === 401 &&
      token &&
      /token/i.test(mensagem) &&
      !url.includes('/auth/login') &&
      !url.includes('/auth/registo')
    ) {
      localStorage.removeItem('museu_token');
      sessionStorage.setItem('museu_sessao_expirada', '1');
      window.dispatchEvent(new Event('museu:sessao-expirada'));
    }

    return Promise.reject(error);
  }
);

export const resolveMediaUrl = (url?: string): string => {
  if (!url) return '';
  if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('data:')) {
    return url;
  }
  return `${SERVER_URL}${url.startsWith('/') ? '' : '/'}${url}`;
};
