import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('school_erp_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [token, setToken] = useState(() => localStorage.getItem('school_erp_token') || null);
  const [activeBranch, setActiveBranch] = useState(() => localStorage.getItem('school_erp_active_branch') || '');
  const [canSimulateRoles, setCanSimulateRoles] = useState(() => Boolean(localStorage.getItem('school_erp_root_token')));
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const clearSession = () => {
    setUser(null);
    setToken(null);
    setActiveBranch('');
    setCanSimulateRoles(false);
    localStorage.removeItem('school_erp_token');
    localStorage.removeItem('school_erp_user');
    localStorage.removeItem('school_erp_active_branch');
    localStorage.removeItem('school_erp_root_token');
  };

  useEffect(() => {
    const verifySession = async () => {
      const storedToken = localStorage.getItem('school_erp_token');
      if (storedToken) {
        try {
          const res = await api.get('/auth/me');
          if (res.data.success && res.data.user) {
            setUser(res.data.user);
            setToken(storedToken);
            localStorage.setItem('school_erp_user', JSON.stringify(res.data.user));
            if (res.data.user.branchId && !localStorage.getItem('school_erp_active_branch')) {
              setActiveBranch(res.data.user.branchId);
              localStorage.setItem('school_erp_active_branch', res.data.user.branchId);
            }
          } else {
            clearSession();
          }
        } catch (err) {
          console.warn('[Auth] Session verification failed, clearing invalid token:', err.message);
          clearSession();
        }
      } else {
        clearSession();
      }
      setLoading(false);
    };

    verifySession();
  }, []);

  const login = async (email, password) => {
    setError(null);
    const normalizedEmail = (email || '').toLowerCase().trim();

    if (!normalizedEmail || !password) {
      const msg = 'Please enter both institutional email and password.';
      setError(msg);
      return { success: false, message: msg };
    }

    try {
      const res = await api.post('/auth/login', { email: normalizedEmail, password });
      if (res.data.success && res.data.token && res.data.user) {
        const { token: newToken, user: loggedUser } = res.data;
        setToken(newToken);
        setUser(loggedUser);
        localStorage.setItem('school_erp_token', newToken);
        localStorage.setItem('school_erp_user', JSON.stringify(loggedUser));

        if (loggedUser.role === 'super_admin' || loggedUser.role === 'school_owner') {
          localStorage.setItem('school_erp_root_token', newToken);
          setCanSimulateRoles(true);
        } else {
          localStorage.removeItem('school_erp_root_token');
          setCanSimulateRoles(false);
        }

        if (loggedUser.branchId) {
          setActiveBranch(loggedUser.branchId);
          localStorage.setItem('school_erp_active_branch', loggedUser.branchId);
        } else {
          setActiveBranch('');
          localStorage.removeItem('school_erp_active_branch');
        }

        return { success: true, user: loggedUser };
      }

      const msg = res.data.message || 'Authentication failed.';
      setError(msg);
      return { success: false, message: msg };
    } catch (err) {
      const msg =
        err.response?.data?.message ||
        (err.code === 'ERR_NETWORK'
          ? 'Backend server is not reachable. Please start the backend server.'
          : err.message) ||
        'Invalid email or password.';
      setError(msg);
      return { success: false, message: msg };
    }
  };

  const logout = async () => {
    try {
      if (token) {
        await api.post('/auth/logout');
      }
    } catch {
      // Ignore logout API errors during cleanup
    } finally {
      clearSession();
      window.location.href = '/login';
    }
  };

  /**
   * Role Persona Switcher — strictly available only when authenticated with a Super Admin / School Owner JWT
   */
  const switchRole = async (targetRole) => {
    const rootToken = localStorage.getItem('school_erp_root_token');
    if (!rootToken) {
      return { success: false, message: 'Role simulation requires Super Admin authentication.' };
    }

    setLoading(true);
    try {
      const res = await api.post(
        '/auth/switch-demo-role',
        { targetRole },
        { headers: { Authorization: `Bearer ${rootToken}` } }
      );
      if (res.data.success && res.data.token && res.data.user) {
        const { token: switchedToken, user: switchedUser } = res.data;
        setToken(switchedToken);
        setUser(switchedUser);
        localStorage.setItem('school_erp_token', switchedToken);
        localStorage.setItem('school_erp_user', JSON.stringify(switchedUser));
        return { success: true, user: switchedUser };
      }
      return { success: false, message: res.data.message || 'Failed switching role.' };
    } catch (err) {
      const msg = err.response?.data?.message || err.message || 'Role switch unauthorized.';
      setError(msg);
      return { success: false, message: msg };
    } finally {
      setLoading(false);
    }
  };

  const switchBranch = (branchId) => {
    setActiveBranch(branchId);
    if (branchId && branchId !== 'all') {
      localStorage.setItem('school_erp_active_branch', branchId);
    } else {
      localStorage.removeItem('school_erp_active_branch');
    }
  };

  const hasRole = (...roles) => {
    if (!user) return false;
    if (user.role === 'super_admin' || user.role === 'school_owner') return true;
    return roles.includes(user.role);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        activeBranch,
        canSimulateRoles,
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
