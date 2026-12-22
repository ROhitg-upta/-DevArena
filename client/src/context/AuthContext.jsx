import { createContext, useCallback, useEffect, useMemo, useState } from 'react';
import {
  clearAccessToken,
  configureAuthHandlers,
  setAccessToken,
} from '@/lib/axios';
import {
  loginApi,
  logoutApi,
  refreshSessionApi,
  registerApi,
} from '@/api/auth.api';

export const AuthContext = createContext(null);

let inFlightBootstrapPromise = null;

const runRefreshOnce = () => {
  if (!inFlightBootstrapPromise) {
    inFlightBootstrapPromise = refreshSessionApi().finally(() => {
      inFlightBootstrapPromise = null;
    });
  }
  return inFlightBootstrapPromise;
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isInitializing, setIsInitializing] = useState(true);

  const clearSessionState = useCallback(() => {
    clearAccessToken();
    setUser(null);
  }, []);

  const refreshSession = useCallback(async () => {
    const response = await runRefreshOnce();
    const { user: nextUser, accessToken } = response.data;
    setAccessToken(accessToken);
    setUser(nextUser);
    return accessToken;
  }, []);

  useEffect(() => {
    configureAuthHandlers({
      refreshFn: refreshSession,
      onFailureFn: clearSessionState,
    });

    return () => {
      configureAuthHandlers();
    };
  }, [refreshSession, clearSessionState]);

  useEffect(() => {
    let active = true;

    runRefreshOnce()
      .then((response) => {
        if (!active) return;
        setAccessToken(response.data.accessToken);
        setUser(response.data.user);
      })
      .catch(() => {
        if (!active) return;
        clearAccessToken();
        setUser(null);
      })
      .finally(() => {
        if (active) {
          setIsInitializing(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  const login = useCallback(async (credentials) => {
    const response = await loginApi(credentials);
    const { user: nextUser, accessToken } = response.data;
    setAccessToken(accessToken);
    setUser(nextUser);
    return response;
  }, []);

  const register = useCallback(async (payload) => {
    const response = await registerApi(payload);
    const { user: nextUser, accessToken } = response.data;
    setAccessToken(accessToken);
    setUser(nextUser);
    return response;
  }, []);

  const logout = useCallback(async () => {
    try {
      await logoutApi();
    } finally {
      clearSessionState();
    }
  }, [clearSessionState]);

  const updateUser = useCallback((nextUser) => {
    setUser(nextUser);
  }, []);

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      isInitializing,
      login,
      register,
      logout,
      refreshSession,
      updateUser,
    }),
    [user, isInitializing, login, register, logout, refreshSession, updateUser]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
