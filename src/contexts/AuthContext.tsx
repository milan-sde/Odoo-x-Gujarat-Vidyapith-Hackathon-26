import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import type { AppRole } from "@/types/auth";

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  role: AppRole | null;
}

export interface Session {
  user: {
    id: string;
    email?: string;
  };
}

interface AuthContextType {
  user: AuthUser | null;
  session: Session | null;
  loading: boolean;
  signUp: (email: string, password: string, name: string, role: AppRole) => Promise<{ error: string | null }>;
  signIn: (email: string, password: string) => Promise<{ error: string | null }>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

const STORAGE_KEY = "pixel_perfect_auth_user";
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  const persistUser = useCallback((u: AuthUser) => {
    setUser(u);
    setSession({ user: { id: u.id, email: u.email } });
    localStorage.setItem(STORAGE_KEY, JSON.stringify(u));
    window.dispatchEvent(new CustomEvent("fleet-auth-change"));
  }, []);

  useEffect(() => {
    const savedUser = localStorage.getItem(STORAGE_KEY);
    if (savedUser) {
      try {
        const parsedUser = JSON.parse(savedUser);
        setUser(parsedUser);
        setSession({ user: { id: parsedUser.id, email: parsedUser.email } });
      } catch (e) {
        console.error("Failed to parse saved user", e);
      }
    }
    setLoading(false);
  }, [persistUser]);

  const signUp = useCallback(
    async (email: string, password: string, name: string, role: AppRole) => {
      try {
        const response = await fetch(`${API_URL}/api/signup`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, password, name, role }),
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "Sign up failed");
        const newUser: AuthUser = data.user;
        persistUser(newUser);
        return { error: null };
      } catch (error: any) {
        return { error: error.message };
      }
    },
    [persistUser]
  );

  const signIn = useCallback(
    async (email: string, password: string) => {
      try {
        const response = await fetch(`${API_URL}/api/login`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, password }),
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "Login failed");
        persistUser(data.user);
        return { error: null };
      } catch (error: any) {
        return { error: error.message };
      }
    },
    [persistUser]
  );

  const signOut = useCallback(async () => {
    setUser(null);
    setSession(null);
    localStorage.removeItem(STORAGE_KEY);
  }, []);

  return (
    <AuthContext.Provider value={{ user, session, loading, signUp, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
};
