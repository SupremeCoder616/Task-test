import { useCallback, useEffect, useMemo, useState } from 'react';
import { api } from '../api/client';
import { AuthContext } from './auth-context';

const STORAGE_KEY = 'pm-tool-auth';

const readStoredSession = () => {
  try {
    const rawValue = localStorage.getItem(STORAGE_KEY);
    return rawValue ? JSON.parse(rawValue) : null;
  } catch {
    return null;
  }
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const clearSession = useCallback(() => {
    setUser(null);
    setToken(null);
    localStorage.removeItem(STORAGE_KEY);
  }, []);

  const persistSession = useCallback((nextUser, nextToken) => {
    setUser(nextUser);
    setToken(nextToken);
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        user: nextUser,
        token: nextToken,
      }),
    );
  }, []);

  useEffect(() => {
    const storedSession = readStoredSession();

    if (!storedSession?.token) {
      setIsLoading(false);
      return;
    }

    const bootstrapSession = async () => {
      try {
        const response = await api.getMe(storedSession.token);
        persistSession(response.data, storedSession.token);
      } catch {
        clearSession();
      } finally {
        setIsLoading(false);
      }
    };

    bootstrapSession();
  }, [clearSession, persistSession]);

  const login = useCallback(
    async (credentials) => {
      const response = await api.login(credentials);
      persistSession(response.data.user, response.data.token);
      return response;
    },
    [persistSession],
  );

  const register = useCallback(
    async (payload) => {
      const response = await api.register(payload);
      persistSession(response.data.user, response.data.token);
      return response;
    },
    [persistSession],
  );

  const logout = useCallback(() => {
    clearSession();
  }, [clearSession]);

  const value = useMemo(
    () => ({
      user,
      token,
      isLoading,
      isAuthenticated: Boolean(user && token),
      login,
      register,
      logout,
      clearSession,
    }),
    [clearSession, isLoading, login, logout, register, token, user],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
