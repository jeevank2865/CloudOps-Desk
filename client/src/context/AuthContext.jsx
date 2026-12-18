import { createContext, useContext, useEffect, useState } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [sessionError, setSessionError] = useState('');
  const [retryCount, setRetryCount] = useState(0);
  const [loading, setLoading] = useState(() => Boolean(localStorage.getItem('cloudops_token')));
  useEffect(() => {
    if (!localStorage.getItem('cloudops_token')) return;
    let active = true;
    api.get('/auth/me').then(({ data }) => { if (active) setUser(data.user); }).catch((error) => {
      if (active && error.response?.status !== 401) setSessionError('Unable to verify your session. Check your connection and try again.');
    }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [retryCount]);
  useEffect(() => {
    const expire = () => { setUser(null); setSessionError(''); };
    window.addEventListener('cloudops-session-expired', expire);
    return () => window.removeEventListener('cloudops-session-expired', expire);
  }, []);
  const retrySession = () => { setSessionError(''); setLoading(true); setRetryCount((value) => value + 1); };
  const authenticate = async (path, values) => {
    const { data } = await api.post(`/auth/${path}`, values);
    localStorage.setItem('cloudops_token', data.token);
    setUser(data.user);
  };
  const logout = () => { localStorage.removeItem('cloudops_token'); setUser(null); };
  return <AuthContext.Provider value={{ user, loading, sessionError, retrySession, authenticate, logout }}>{children}</AuthContext.Provider>;
}
// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => useContext(AuthContext);
