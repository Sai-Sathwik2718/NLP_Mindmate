import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import axios, { AxiosInstance } from "axios";
import { useQueryClient } from "@tanstack/react-query";

// User structure
export interface User {
  id: number;
  username: string;
  email: string;
  role: string;
  is_active: boolean;
  is_suspended: boolean;
  created_at: string;
}

// Chat Session structure
export interface ChatSession {
  id: number;
  user_id: number;
  title: string;
  created_at: string;
}

// Context interface
interface AppContextType {
  user: User | null;
  token: string | null;
  darkMode: boolean;
  activeChatId: number | null;
  chatSessions: ChatSession[];
  loading: boolean;
  api: AxiosInstance;
  toggleDarkMode: () => void;
  setDarkMode: (dark: boolean) => void;
  login: (token: string, username: string, role: string) => Promise<void>;
  logout: () => void;
  setActiveChatId: (id: number | null) => void;
  refreshSessions: () => Promise<void>;
  setChatSessions: React.Dispatch<React.SetStateAction<ChatSession[]>>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

// Preconfigured Axios instance for backend communications
const apiInstance = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "/api/v1",
});

const THEME_KEY = "mm_theme";

const getInitialDarkMode = (): boolean => {
  try {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved) return saved === "dark";
    return window.matchMedia?.("(prefers-color-scheme: dark)").matches ?? false;
  } catch {
    return false;
  }
};

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const queryClient = useQueryClient();
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(localStorage.getItem("mm_token"));
  const [darkMode, setDarkModeState] = useState<boolean>(getInitialDarkMode);
  const [activeChatId, setActiveChatIdState] = useState<number | null>(null);
  const [chatSessions, setChatSessions] = useState<ChatSession[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  // Set active chat and sync to localStorage
  const setActiveChatId = useCallback((id: number | null) => {
    setActiveChatIdState(id);
    if (id) {
      localStorage.setItem("mm_active_chat", id.toString());
    } else {
      localStorage.removeItem("mm_active_chat");
    }
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem("mm_token");
    localStorage.removeItem("mm_active_chat");
    setToken(null);
    setUser(null);
    setChatSessions([]);
    setActiveChatIdState(null);
    // Drop every cached per-user query so the next account never sees stale data
    queryClient.clear();
  }, [queryClient]);

  // Configure Axios Request interceptor to append JWT
  useEffect(() => {
    const requestInterceptor = apiInstance.interceptors.request.use(
      (config) => {
        const storedToken = localStorage.getItem("mm_token");
        if (storedToken) {
          config.headers.Authorization = `Bearer ${storedToken}`;
        }
        return config;
      },
      (error) => Promise.reject(error)
    );

    return () => {
      apiInstance.interceptors.request.eject(requestInterceptor);
    };
  }, []);

  // Configure Axios Response interceptor to handle token expiry (401s)
  useEffect(() => {
    const responseInterceptor = apiInstance.interceptors.response.use(
      (response) => response,
      (error) => {
        // A failed login attempt also returns 401 — that must not reset app state
        const isLoginRequest = String(error.config?.url || "").includes("/auth/login");
        if (error.response?.status === 401 && !isLoginRequest) {
          logout();
        }
        return Promise.reject(error);
      }
    );

    return () => {
      apiInstance.interceptors.response.eject(responseInterceptor);
    };
  }, [logout]);

  // Fetch current user details on boot (and after login) if token is present
  useEffect(() => {
    let cancelled = false;

    const bootstrap = async () => {
      if (token) {
        try {
          const res = await apiInstance.get("/auth/profile");
          if (cancelled) return;
          setUser(res.data);

          // Get sessions
          const chatsRes = await apiInstance.get("/chat/sessions");
          if (cancelled) return;
          setChatSessions(chatsRes.data);

          // Restore active chat if any
          const savedActiveChat = localStorage.getItem("mm_active_chat");
          if (savedActiveChat) {
            const activeId = parseInt(savedActiveChat, 10);
            if (chatsRes.data.some((c: ChatSession) => c.id === activeId)) {
              setActiveChatIdState(activeId);
            }
          }
        } catch (e) {
          console.error("Authentication bootstrap failed:", e);
          if (!cancelled) logout();
        }
      }
      if (!cancelled) setLoading(false);
    };

    bootstrap();
    return () => {
      cancelled = true;
    };
  }, [token, logout]);

  // Manage dark mode classes on root html node and persist the preference
  useEffect(() => {
    const root = window.document.documentElement;
    root.classList.toggle("dark", darkMode);
    try {
      localStorage.setItem(THEME_KEY, darkMode ? "dark" : "light");
    } catch {
      /* storage unavailable — preference simply won't persist */
    }
  }, [darkMode]);

  const toggleDarkMode = useCallback(() => setDarkModeState((d) => !d), []);
  const setDarkMode = useCallback((dark: boolean) => setDarkModeState(dark), []);

  const login = useCallback(async (newToken: string, _username: string, _role: string) => {
    localStorage.setItem("mm_token", newToken);
    // Hold route guards in a loading state until the profile has been fetched,
    // otherwise role-based routes (e.g. /admin) would redirect before the user loads.
    setLoading(true);
    setToken(newToken);
  }, []);

  const refreshSessions = useCallback(async () => {
    if (!localStorage.getItem("mm_token")) return;
    try {
      const res = await apiInstance.get("/chat/sessions");
      setChatSessions(res.data);
    } catch (e) {
      console.error("Failed to refresh chat sessions list:", e);
    }
  }, []);

  const value = useMemo<AppContextType>(
    () => ({
      user,
      token,
      darkMode,
      activeChatId,
      chatSessions,
      loading,
      api: apiInstance,
      toggleDarkMode,
      setDarkMode,
      login,
      logout,
      setActiveChatId,
      refreshSessions,
      setChatSessions,
    }),
    [user, token, darkMode, activeChatId, chatSessions, loading, toggleDarkMode, setDarkMode, login, logout, setActiveChatId, refreshSessions]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error("useApp must be used within an AppProvider");
  }
  return context;
};
