import { createContext, useContext, useState, useEffect } from "react";
import axios from "axios";
import { API_BASE_URL } from "../lib/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem("safesend_token"));
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!token) {
      setLoading(false);
      return;
    }

    const controller = new AbortController();

    axios
      .get(`${API_BASE_URL}/me`, {
        headers: { Authorization: `Bearer ${token}` },
        signal: controller.signal,
        timeout: 8000,
      })
      .then((res) => setUser(res.data))
      .catch((err) => {
        if (axios.isCancel(err) || err.code === "ERR_CANCELED") return;
        // Timeout or a down API is not a bad token — keep the session.
        if (err.code === "ECONNABORTED" || !err.response) return;
        setToken(null);
        localStorage.removeItem("safesend_token");
      })
      .finally(() => setLoading(false));

    return () => controller.abort();
  }, [token]);

  const login = async (email, password) => {
    const response = await axios.post(`${API_BASE_URL}/login`, { email, password });
    const newToken = response.data.access_token;
    localStorage.setItem("safesend_token", newToken);
    setToken(newToken);
    setUser({ email: response.data.email });
  };

  const register = async (email, password) => {
    const response = await axios.post(`${API_BASE_URL}/register`, { email, password });
    const newToken = response.data.access_token;
    localStorage.setItem("safesend_token", newToken);
    setToken(newToken);
    setUser({ email: response.data.email });
  };

  const logout = () => {
    localStorage.removeItem("safesend_token");
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ token, user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}