import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { api } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('scitrs_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);

  const refreshUnread = useCallback(async () => {
    if (!localStorage.getItem('scitrs_token')) {
      setUnreadCount(0);
      return;
    }
    try {
      const res = await api.getUnreadCount();
      setUnreadCount(res.count || 0);
    } catch {
      // ignore if unauthenticated
    }
  }, []);

  useEffect(() => {
    if (user) {
      refreshUnread();
    }
  }, [user, refreshUnread]);

  const login = async (email, password) => {
    setLoading(true);
    try {
      const res = await api.login({ email, password });
      localStorage.setItem('scitrs_token', res.token);
      localStorage.setItem('scitrs_user', JSON.stringify(res.user));
      setUser(res.user);
      return res.user;
    } finally {
      setLoading(false);
    }
  };

  const register = async (payload) => {
    setLoading(true);
    try {
      const res = await api.register(payload);
      localStorage.setItem('scitrs_token', res.token);
      localStorage.setItem('scitrs_user', JSON.stringify(res.user));
      setUser(res.user);
      return res.user;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem('scitrs_token');
    localStorage.removeItem('scitrs_user');
    setUser(null);
    setUnreadCount(0);
  };

  const updateLocalUser = (updated) => {
    localStorage.setItem('scitrs_user', JSON.stringify(updated));
    setUser(updated);
  };

  return (
    <AuthContext.Provider value={{ user, loading, unreadCount, refreshUnread, login, register, logout, updateLocalUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
