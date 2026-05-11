import { create } from "zustand";
import axios from "axios";
import {
  Employee,
  CreateEmployeeRequest,
  UpdateEmployeeRequest,
  PaginatedResponse,
} from "@/types";
import { useAuthStore } from "./authStore";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

interface EmployeeState {
  employees: Employee[];
  total: number;
  isLoading: boolean;
  error: string | null;
  currentPage: number;
  limit: number;

  fetchEmployees: (
    token: string,
    page?: number,
    limit?: number,
    searchQuery?: string,
  ) => Promise<void>;
  // Sesuaikan tipe id dengan yang ada di interface Employee (misal string atau number)
  getEmployeeDetail: (token: string, id: string) => Promise<Employee>;
  createEmployee: (token: string, data: CreateEmployeeRequest) => Promise<void>;
  updateEmployee: (
    token: string,
    id: string,
    data: UpdateEmployeeRequest,
  ) => Promise<void>;
  deleteEmployee: (token: string, id: string) => Promise<void>;
  setPage: (page: number) => void;
  setLimit: (limit: number) => void;
}

export const useEmployeeStore = create<EmployeeState>((set, get) => ({
  employees: [],
  total: 0,
  isLoading: false,
  error: null,
  currentPage: 1,
  limit: 10,

  fetchEmployees: async (
    token: string,
    page = 1,
    limit = 10,
    searchQuery = "",
  ) => {
    set({ isLoading: true, error: null });
    try {
      const params: Record<string, any> = { page, limit };
      if (searchQuery) {
        params.name = searchQuery;
      }

      const response = await axios.get<PaginatedResponse<Employee>>(
        `${API_BASE_URL}/karyawan`,
        {
          params,
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      set({
        employees: response.data.response,
        total: response.data.total_data,
        currentPage: page,
        limit,
        isLoading: false,
      });
    } catch (error) {
      const message =
        error instanceof axios.AxiosError
          ? error.response?.data?.meta?.message || "Failed to fetch employees"
          : "Failed to fetch employees";
      set({ error: message, isLoading: false });
      throw error;
    }
  },

  getEmployeeDetail: async (token: string, id: string): Promise<Employee> => {
    try {
      const response = await axios.get<{ meta: any; response: Employee }>(
        `${API_BASE_URL}/karyawan/${id}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );
      return response.data.response;
    } catch (error) {
      const message =
        error instanceof axios.AxiosError
          ? error.response?.data?.meta?.message ||
            "Failed to fetch employee detail"
          : "Failed to fetch employee detail";
      throw new Error(message);
    }
  },

  createEmployee: async (token: string, data: CreateEmployeeRequest) => {
    set({ isLoading: true, error: null });
    try {
      await axios.post(`${API_BASE_URL}/karyawan`, data, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      // Refetch employees
      const state = get();
      await state.fetchEmployees(token, state.currentPage, state.limit);
      set({ isLoading: false });
    } catch (error) {
      const message =
        error instanceof axios.AxiosError
          ? error.response?.data?.meta?.message || "Failed to create employee"
          : "Failed to create employee";
      set({ error: message, isLoading: false });
      throw error;
    }
  },

  updateEmployee: async (
    token: string,
    id: string,
    data: UpdateEmployeeRequest,
  ) => {
    set({ isLoading: true, error: null });
    try {
      await axios.put(`${API_BASE_URL}/karyawan/${id}`, data, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const currentUser = useAuthStore.getState().user;
      const logout = useAuthStore.getState().logout;

      // CEK: Jika yang diupdate adalah akun diri sendiri
      if (currentUser && currentUser.id.toString() === id.toString()) {
        logout();
        window.location.href = "/login";
        return;
      }

      const state = get();
      await state.fetchEmployees(token, state.currentPage, state.limit);
      set({ isLoading: false });
    } catch (error) {
      const message =
        error instanceof axios.AxiosError
          ? error.response?.data?.meta?.message || "Failed to update employee"
          : "Failed to update employee";
      set({ error: message, isLoading: false });
      throw error;
    }
  },

  deleteEmployee: async (token: string, id: string) => {
    set({ isLoading: true, error: null });
    try {
      await axios.delete(`${API_BASE_URL}/karyawan/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const currentUser = useAuthStore.getState().user;
      const logout = useAuthStore.getState().logout;

      // CEK: Jika yang dihapus adalah akun diri sendiri
      if (currentUser && currentUser.id.toString() === id.toString()) {
        alert("Akun Anda telah dihapus.");
        logout();
        window.location.href = "/login";
        return;
      }

      const state = get();
      await state.fetchEmployees(token, state.currentPage, state.limit);
      set({ isLoading: false });
    } catch (error) {
      const message =
        error instanceof axios.AxiosError
          ? error.response?.data?.meta?.message || "Failed to delete employee"
          : "Failed to delete employee";
      set({ error: message, isLoading: false });
      throw error;
    }
  },

  setPage: (page: number) => set({ currentPage: page }),
  setLimit: (limit: number) => set({ limit, currentPage: 1 }),
}));
