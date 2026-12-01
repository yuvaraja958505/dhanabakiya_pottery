import React, { createContext, useContext, useState, useEffect } from 'react';
import { apiFetch } from '../services/apiClient';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const savedUser = localStorage.getItem('user');
      return savedUser ? JSON.parse(savedUser) : null;
    } catch (e) {
      return null;
    }
  });
  const [authChecked, setAuthChecked] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Check session auth on load without prematurely logging out on minor fetch delays
    apiFetch('auth/me.php')
      .then(res => {
        if (res.success && res.data?.user) {
          setUser(res.data.user);
          localStorage.setItem('user', JSON.stringify(res.data.user));
        } else if (res.message && (res.message.includes('401') || res.message.includes('not authenticated'))) {
          // Explicit unauthorized response from server
          setUser(null);
          localStorage.removeItem('user');
          localStorage.removeItem('token');
        }
      })
      .catch(() => {
        // If network request fails, keep existing local user session
      })
      .finally(() => setAuthChecked(true));
  }, []);

  const login = async (username, password) => {
    setLoading(true);
    const res = await apiFetch('auth/login.php', {
      method: 'POST',
      body: { username, password }
    });
    setLoading(false);
    if (res.success && res.data?.user) {
      setUser(res.data.user);
      localStorage.setItem('user', JSON.stringify(res.data.user));
      if (res.data.token) {
        localStorage.setItem('token', res.data.token);
      }
    }
    return res;
  };

  const logout = async () => {
    await apiFetch('auth/logout.php', { method: 'POST' });
    setUser(null);
    localStorage.removeItem('user');
    localStorage.removeItem('token');
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, loading, authChecked }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);

