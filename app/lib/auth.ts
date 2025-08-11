"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import Cookies from "js-cookie";
import { User } from "@/app/types";

// Cookie storage adapter for Zustand
const cookieStorage = {
  getItem: (name: string): string | null => {
    const cookie = Cookies.get(name);
    console.log("🍪 Getting cookie:", name, cookie ? "exists" : "missing");
    return cookie || null;
  },
  setItem: (name: string, value: string): void => {
    console.log("🍪 Setting cookie:", name, value);
    Cookies.set(name, value, {
      expires: 7, // 7 days
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/'
    });
  },
  removeItem: (name: string): void => {
    console.log("🍪 Removing cookie:", name);
    Cookies.remove(name, { path: '/' });
  },
};

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  login: (username: string, password: string) => Promise<boolean>;
  logout: () => void;
  refreshUser: (userId: string) => Promise<void>;
}

export const useAuth = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      isAuthenticated: false,
      login: async (username: string, password: string) => {
        try {
          console.log("🔑 Attempting login for:", username);
          const response = await fetch("/api/auth/login", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({ username, password }),
          });

          if (response.ok) {
            const userData = await response.json();
            console.log("✅ Login successful:", userData);
            set({
              user: userData,
              isAuthenticated: true
            });
            return true;
          }

          console.log("❌ Login failed: Invalid credentials");
          return false;
        } catch (error) {
          console.error("💥 Login error:", error);
          return false;
        }
      },
      logout: () => {
        console.log("🚪 Logging out");
        set({ user: null, isAuthenticated: false });
      },
      refreshUser: async (userId: string) => {
        try {
          const response = await fetch(`/api/users/${userId}`);
          if (response.ok) {
            const userData = await response.json();
            set({ user: userData });
          }
        } catch (error) {
          console.error("Error refreshing user data:", error);
        }
      },
    }),
    {
      name: "auth-storage",
      storage: createJSONStorage(() => cookieStorage),
      partialize: (state) => ({
        user: state.user,
        isAuthenticated: state.isAuthenticated
      })
    }
  )
);