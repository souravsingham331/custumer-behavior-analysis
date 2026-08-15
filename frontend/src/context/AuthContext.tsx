"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { User, UserRole } from "@/types";
import { api, getStoredToken, setStoredToken } from "@/lib/api";

interface AuthContextType {
  user: User | null;
  token: string | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, fullName?: string, role?: string) => Promise<void>;
  logout: () => void;
  demoLogin: (role: UserRole) => Promise<void>;
  isAdmin: boolean;
  isAnalyst: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initAuth = async () => {
      const stored = getStoredToken();
      if (stored) {
        setToken(stored);
        try {
          const me = await api.getMe();
          setUser(me);
        } catch {
          // Token invalid, clear
          setStoredToken(null);
          setToken(null);
          setUser(null);
        }
      } else {
        // Automatically log in with default demo admin if not authenticated
        try {
          const res = await api.login("admin@analytics.com", "admin123");
          setStoredToken(res.access_token);
          setToken(res.access_token);
          setUser(res.user);
        } catch {
          // backend not reachable yet
        }
      }
      setLoading(false);
    };

    initAuth();
  }, []);

  const login = async (email: string, password: string) => {
    const res = await api.login(email, password);
    setStoredToken(res.access_token);
    setToken(res.access_token);
    setUser(res.user);
  };

  const register = async (email: string, password: string, fullName?: string, role?: string) => {
    await api.register(email, password, fullName, role);
    await login(email, password);
  };

  const demoLogin = async (role: UserRole) => {
    const credentials = {
      admin: { email: "admin@analytics.com", password: "admin123" },
      analyst: { email: "analyst@analytics.com", password: "analyst123" },
      viewer: { email: "viewer@analytics.com", password: "viewer123" },
    };
    const cred = credentials[role];
    await login(cred.email, cred.password);
  };

  const logout = () => {
    setStoredToken(null);
    setToken(null);
    setUser(null);
  };

  const isAdmin = user?.role === "admin";
  const isAnalyst = user?.role === "admin" || user?.role === "analyst";

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        login,
        register,
        logout,
        demoLogin,
        isAdmin,
        isAnalyst,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
