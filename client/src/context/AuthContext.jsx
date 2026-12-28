// BookMyTurf/client/src/context/AuthContext.jsx
import { useEffect, useState } from 'react';
import { AuthContext } from '../hooks/useAuth.js';
import { api, refreshSession, setAccessToken, setExpiredHandler } from '../api/axiosClient.js';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setExpiredHandler(() => setUser(null));
    refreshSession().then(setUser).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const authenticate = async (path, payload) => {
    const { data } = await api.post(path, payload);
    setAccessToken(data.data.accessToken);
    setUser(data.data.user);
  };

  const logout = async () => {
    await api.post('/auth/logout');
    setAccessToken(null);
    setUser(null);
  };

  const value = {
    user,
    loading,
    logout,
    login: (payload) => authenticate('/auth/login', payload),
    register: (payload) => authenticate('/auth/register', payload),
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}