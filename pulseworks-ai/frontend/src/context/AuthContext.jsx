import {
  createContext,
  useContext,
  useCallback,
  useEffect,
  useMemo,
  useState
} from "react";

import api from "../services/api";

const C = createContext(null);

async function register(credentials) {
  return api.post("/auth/register", credentials);
}

export function AuthProvider({ children }) {

  const [user, setUser] = useState(null);

  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      const r = await api.get("/auth/profile");
      setUser(r.data.user);
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const login = useCallback(async credentials => {
    const r = await api.post("/auth/login", credentials);
    setUser(r.data.user);
    return r.data;
  }, []);

  const logout = useCallback(async () => {
    try {
      await api.post("/auth/logout");
    } finally {
      setUser(null);
    }
  }, []);

  const value = useMemo(
    () => ({
      user,
      loading,
      login,
      register,
      logout,
      refresh
    }),
    [user, loading, login, logout, refresh]
  );

  return (
    <C.Provider
      value={value}
    >
      {children}
    </C.Provider>
  );
}

export const useAuth = () => useContext(C);