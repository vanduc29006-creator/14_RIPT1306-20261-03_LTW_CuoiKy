import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { apiFetch } from '../api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem('token'));
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    let active = true;
    async function verify() {
      if (!token) { setLoading(false); return; }
      try { const result = await apiFetch('/auth/me'); if (active) setUser(result.user); }
      catch (_error) { localStorage.removeItem('token'); if (active) { setToken(null); setUser(null); } }
      finally { if (active) setLoading(false); }
    }
    verify();
    return () => { active = false; };
  }, [token]);
  async function login(email, password) {
    const result = await apiFetch('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) });
    localStorage.setItem('token', result.token);
    setToken(result.token);
    setUser(result.user);
    return result.user;
  }
  async function register(values) {
    const result = await apiFetch('/auth/register', { method: 'POST', body: JSON.stringify(values) });
    localStorage.setItem('token', result.token);
    setToken(result.token);
    setUser(result.user);
    return result.user;
  }
  function logout() { localStorage.removeItem('token'); setToken(null); setUser(null); }
  const value = useMemo(() => ({ user, token, loading, login, register, logout }), [user, token, loading]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
