// Authentication context — replaces Base44 auth with token-based auth.
// On mount: reads token from localStorage → validates via GET /api/auth/me.
// Provides: login, register, logout functions + auth state.

import React, { createContext, useState, useContext, useEffect } from 'react';
import authService from '@/services/authService';
import { getToken, removeToken } from '@/services/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  // user: { id, email, role } from GET /api/auth/me
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoadingAuth, setIsLoadingAuth] = useState(true);

  // Validate token once on app load
  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    const token = getToken();
    if (!token) {
      setIsLoadingAuth(false);
      return;
    }
    try {
      const res = await authService.me();
      // Backend returns { success, user } — unwrap to just the user object
      setUser(res?.user ?? res);
      setIsAuthenticated(true);
    } catch (err) {
      // Only clear the token if the server explicitly rejects it (401/403).
      // Network errors or 5xx should not wipe a valid token.
      if (err?.status === 401 || err?.status === 403) {
        removeToken();
        setUser(null);
        setIsAuthenticated(false);
      }
    } finally {
      setIsLoadingAuth(false);
    }
  };

  // Called from Landing.jsx on login form submit
  const login = async (email, password) => {
    const data = await authService.login(email, password);
    // authService.login already stores the token
    setUser(data.user);
    setIsAuthenticated(true);
    return data;
  };

  // Called from Landing.jsx on register form submit — receives full payload object
  const register = async (payload) => {
    const data = await authService.register(payload);
    setUser(data.user);
    setIsAuthenticated(true);
    return data;
  };

  // Called from Profile.jsx logout button
  const logout = async () => {
    await authService.logout();
    setUser(null);
    setIsAuthenticated(false);
  };

  return (
    <AuthContext.Provider value={{
      user,
      isAuthenticated,
      isLoadingAuth,
      login,
      register,
      logout,
      checkAuth,
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};
