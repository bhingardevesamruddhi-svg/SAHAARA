import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { sahaara } from '../api.mjs';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [serverClock, setServerClock] = useState({ day: null, time: null });
  const [loading, setLoading] = useState(true);

  const refreshMe = useCallback(async () => {
    try {
      const data = await sahaara.me();
      setUser(data.user);
      setServerClock({ day: data.day, time: data.time });
      return data.user;
    } catch (err) {
      if (err.status === 401) {
        setUser(null);
        setServerClock({ day: null, time: null });
        return null;
      }
      throw err;
    }
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const data = await sahaara.me();
        if (!active) return;
        setUser(data.user);
        setServerClock({ day: data.day, time: data.time });
      } catch {
        if (!active) return;
        setUser(null);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const login = useCallback(async (credentials) => {
    const data = await sahaara.login(credentials);
    setUser(data.user);
    try {
      const me = await sahaara.me();
      setUser(me.user);
      setServerClock({ day: me.day, time: me.time });
    } catch {
      // Login already succeeded; user state is set.
    }
    return data.user;
  }, []);

  const register = useCallback(async (payload) => {
    const data = await sahaara.register(payload);
    setUser(data.user);
    try {
      const me = await sahaara.me();
      setUser(me.user);
      setServerClock({ day: me.day, time: me.time });
    } catch {
      // Register already succeeded; user state is set.
    }
    return data.user;
  }, []);

  const logout = useCallback(async () => {
    try {
      await sahaara.logout();
    } finally {
      setUser(null);
      setServerClock({ day: null, time: null });
    }
  }, []);

  const updateSettings = useCallback(async (payload) => {
    const data = await sahaara.updateSettings(payload);
    setUser(data.user);
    try {
      const me = await sahaara.me();
      setUser(me.user);
      setServerClock({ day: me.day, time: me.time });
    } catch {
      // Settings already saved.
    }
    return data.user;
  }, []);

  const clearSession = useCallback(() => {
    setUser(null);
    setServerClock({ day: null, time: null });
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        day: serverClock.day,
        time: serverClock.time,
        loading,
        refreshMe,
        login,
        register,
        logout,
        updateSettings,
        clearSession,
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
