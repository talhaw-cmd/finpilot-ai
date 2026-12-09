import { createContext, useContext, useEffect, useState } from 'react';
import { authService } from '../services/authService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => authService.getCurrentSession());
  const [authLoading, setAuthLoading] = useState(true);

  useEffect(() => {
    let active = true;
    authService.restoreSession().then((restored) => { if (active) setUser(restored); }).finally(() => { if (active) setAuthLoading(false); });
    const onUnauthorized = () => setUser(null);
    window.addEventListener('finsight:unauthorized', onUnauthorized);
    return () => { active = false; window.removeEventListener('finsight:unauthorized', onUnauthorized); };
  }, []);

  // Sync theme preference from user profile or localStorage
  useEffect(() => {
    const savedTheme = user?.theme || localStorage.getItem('finsight_theme') || 'light';
    const root = document.documentElement;
    if (savedTheme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('finsight_theme', savedTheme);
  }, [user?.theme]);

  const login = async (credentials) => {
    setAuthLoading(true);
    try {
      const { user: loggedInUser } = await authService.login(credentials);
      setUser(loggedInUser);
      return loggedInUser;
    } finally {
      setAuthLoading(false);
    }
  };


  const register = async (payload) => {
    setAuthLoading(true);
    try {
      const { user: newUser } = await authService.register(payload);
      setUser(newUser);
      return newUser;
    } finally {
      setAuthLoading(false);
    }
  };

  const updateProfile = async (updates) => {
    const updated = await authService.updateProfile(updates);
    setUser(updated);
    return updated;
  };

  const toggleTheme = async () => {
    const nextTheme = (user?.theme || localStorage.getItem('finsight_theme') || 'light') === 'dark'
      ? 'light'
      : 'dark';
    const root = document.documentElement;
    if (nextTheme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('finsight_theme', nextTheme);
    if (user) {
      await updateProfile({ theme: nextTheme });
    }
  };

  const logout = () => {
    authService.logout();
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
        authLoading,
        login,
        register,
        updateProfile,
        toggleTheme,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
