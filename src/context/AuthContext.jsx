import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('school_erp_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [token, setToken] = useState(() => localStorage.getItem('school_erp_token') || null);
  const [activeBranch, setActiveBranch] = useState(() => localStorage.getItem('school_erp_active_branch') || null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const verifySession = async () => {
      const storedToken = localStorage.getItem('school_erp_token');
      if (storedToken) {
        try {
          const res = await api.get('/auth/me');
          if (res.data.success) {
            setUser(res.data.user);
            localStorage.setItem('school_erp_user', JSON.stringify(res.data.user));
          }
        } catch (err) {
          console.warn('Session verification failed, logging out.');
          logout();
        }
      }
      setLoading(false);
    };

    verifySession();
  }, []);

  const login = async (email, password) => {
    setError(null);
    try {
      const res = await api.post('/auth/login', { email, password });
      if (res.data.success) {
        const { token, user } = res.data;
        setToken(token);
        setUser(user);
        localStorage.setItem('school_erp_token', token);
        localStorage.setItem('school_erp_user', JSON.stringify(user));
        if (user.branchId) {
          setActiveBranch(user.branchId);
          localStorage.setItem('school_erp_active_branch', user.branchId);
        }
        return { success: true, user };
      }
      throw new Error(res.data.message || 'Login failed');
    } catch (err) {
      const msg = err.response?.data?.message || err.message || 'Login error occurred';
      setError(msg);
      return { success: false, message: msg };
    }
  };

  const logout = async () => {
    try {
      if (token) {
        await api.post('/auth/logout');
      }
    } catch (e) {
      // Ignore logout errors
    } finally {
      setUser(null);
      setToken(null);
      localStorage.removeItem('school_erp_token');
      localStorage.removeItem('school_erp_user');
      localStorage.removeItem('school_erp_active_branch');
      window.location.href = '/login';
    }
  };

  /**
   * Fast Demo Role Switcher to inspect any of the 21 roles instantaneously
   */
  const switchRole = async (targetRole) => {
    setLoading(true);
    try {
      const res = await api.post('/auth/switch-demo-role', { targetRole });
      if (res.data.success) {
        const { token, user } = res.data;
        setToken(token);
        setUser(user);
        localStorage.setItem('school_erp_token', token);
        localStorage.setItem('school_erp_user', JSON.stringify(user));
        return { success: true, user };
      }
    } catch (err) {
      console.error('Role switch failed:', err);
      return { success: false, message: err.message };
    } finally {
      setLoading(false);
    }
  };

  const switchBranch = (branchId) => {
    setActiveBranch(branchId);
    localStorage.setItem('school_erp_active_branch', branchId);
  };

  const hasRole = (...roles) => {
    if (!user) return false;
    if (user.role === 'super_admin') return true;
    return roles.includes(user.role);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        activeBranch,
        loading,
        error,
        login,
        logout,
        switchRole,
        switchBranch,
        hasRole,
        isAuthenticated: !!token && !!user
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
export default AuthContext;

