import { create } from "zustand";
import { persist } from "zustand/middleware";
import axios from "axios";
import Cookies from "js-cookie";
import {
  User,
  LoginRequest,
  AuthResponse,
  ResetPasswordRequest,
} from "@/types";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

interface AuthState {
  role: "admin" | "karyawan" | null;
  user: User | null;
  token: string | null;
  isLoading: boolean;
  error: string | null;
  login: (credentials: LoginRequest) => Promise<void>;
  fetchProfile: () => Promise<void>;
  logout: () => void;
  resetPassword: (data: ResetPasswordRequest) => Promise<void>;
  setRole: (role: "admin" | "karyawan" | null) => void;
  setToken: (token: string | null) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      role: null,
      user: null,
      token: null,
      isLoading: false,
      error: null,

      login: async (credentials: LoginRequest) => {
        set({ isLoading: true, error: null });
        try {
          const response = await axios.post<AuthResponse>(
            `${API_BASE_URL}/login`,
            credentials,
          );

          const { access_token, role } = response.data.response;

          // Simpan token dan role di Cookies
          Cookies.set("token", access_token, { expires: 1, path: "/" });
          Cookies.set("role", role, { expires: 1, path: "/" });

          set({
            role: role,
            token: access_token,
            isLoading: false,
          });

          await get().fetchProfile();
        } catch (error) {
          const message =
            error instanceof axios.AxiosError
              ? error.response?.data?.meta?.message || "Login failed"
              : "Login failed";
          set({ error: message, isLoading: false });
          throw error;
        }
      },

      fetchProfile: async () => {
        const state = get();
        if (!state.token) return;
        try {
          const response = await axios.get(`${API_BASE_URL}/profile`, {
            headers: {
              Authorization: `Bearer ${state.token}`,
            },
          });
          set({ user: response.data.response });
        } catch (error) {
          console.error("Failed to fetch profile", error);
        }
      },

      logout: () => {
        // Hapus cookie saat logout
        Cookies.remove("token", { path: "/" });
        Cookies.remove("role", { path: "/" });

        set({
          role: null,
          user: null,
          token: null,
          error: null,
        });
      },

      resetPassword: async (data: ResetPasswordRequest) => {
        set({ isLoading: true, error: null });
        try {
          const state = get();
          if (!state.token) throw new Error("No token found");

          await axios.post(`${API_BASE_URL}/reset-password`, data, {
            headers: {
              Authorization: `Bearer ${state.token}`,
            },
          });

          set({ isLoading: false });
          get().logout();
        } catch (error) {
          const message =
            error instanceof axios.AxiosError
              ? error.response?.data?.meta?.message || "Password reset failed"
              : "Password reset failed";
          set({ error: message, isLoading: false });
          throw error;
        }
      },

      setRole: (role) => set({ role }),
      setToken: (token) => set({ token }),
    }),
    {
      name: "auth-storage",
      partialize: (state) => ({
        user: state.user,
      }),
    },
  ),
);
