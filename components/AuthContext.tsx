"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

// نوع کاربر در سمت کلاینت
export type ClientUser = {
  id: string;
  phone: string;
  name: string | null;
  role: string;
};

type AuthContextValue = {
  user: ClientUser | null;
  isLoading: boolean;
  login: (user: ClientUser) => void;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth باید داخل AuthProvider استفاده شود");
  }
  return ctx;
}

const STORAGE_KEY = "cafe_user";

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<ClientUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // بارگذاری اولیه از LocalStorage
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored) as ClientUser;
        setUser(parsed);
      }
    } catch {
      // اگر داده خراب بود، نادیده می‌گیریم
    } finally {
      setIsLoading(false);
    }
  }, []);

  const login = useCallback((newUser: ClientUser) => {
    setUser(newUser);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(newUser));
  }, []);

  const logout = useCallback(async () => {
    setUser(null);
    localStorage.removeItem(STORAGE_KEY);
    // پاک کردن کوکی سمت سرور
    try {
      await fetch("/api/auth/otp", {
        method: "DELETE",
      });
    } catch {
      // بی‌خطری از خطای شبکه
    }
  }, []);

  const refreshUser = useCallback(async () => {
    try {
      const res = await fetch("/api/auth/me");
      if (res.ok) {
        const data = await res.json();
        if (data.user) {
          setUser(data.user);
          localStorage.setItem(STORAGE_KEY, JSON.stringify(data.user));
        }
      }
    } catch {
      // بی‌خطری از خطای شبکه
    }
  }, []);

  return (
    <AuthContext.Provider
      value={{ user, isLoading, login, logout, refreshUser }}
    >
      {children}
    </AuthContext.Provider>
  );
}
