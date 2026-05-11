import { create } from "zustand";
import axios, { AxiosError } from "axios";
import { Attendance, AttendanceDetail, PaginatedResponse } from "@/types";
import { useAuthStore } from "./authStore";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

interface AttendanceState {
  attendances: Attendance[];
  total: number;
  isLoading: boolean;
  error: string | null;
  currentPage: number;
  limit: number;
  selectedEmployeeId?: string;

  fetchAttendances: (
    token: string,
    page?: number,
    limit?: number,
    employeeId?: string,
    isDashboard?: boolean,
  ) => Promise<void>;
  getAttendanceDetail: (
    token: string,
    id: string | number,
  ) => Promise<AttendanceDetail>;
  createAttendance: (token: string, data: FormData) => Promise<void>;
  setPage: (page: number) => void;
  setLimit: (limit: number) => void;
  setSelectedEmployee: (employeeId?: string) => void;
  getSummary: () => { total: number };
}

export const useAttendanceStore = create<AttendanceState>((set, get) => ({
  attendances: [],
  total: 0,
  isLoading: false,
  error: null,
  currentPage: 1,
  limit: 10,
  selectedEmployeeId: undefined,

  fetchAttendances: async (
    token: string,
    page = 1,
    limit = 10,
    employeeId?: string,
    isDashboard: boolean = false,
  ) => {
    set({ isLoading: true, error: null });
    try {
      const params: Record<string, any> = { page, limit };
      const { role, user } = useAuthStore.getState();

      let endpoint = `${API_BASE_URL}/absensi`;
      if (role === "admin" && user?.id && isDashboard) {
        endpoint = `${endpoint}?employee_id=${user.id}`;
      } else if (employeeId) {
        params.employee_id = employeeId;
      }

      const response = await axios.get<PaginatedResponse<Attendance>>(
        endpoint,
        {
          params,
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      set({
        attendances: response.data.response,
        total: response.data.total_data,
        currentPage: page,
        limit,
        isLoading: false,
      });
    } catch (error) {
      const message =
        error instanceof AxiosError
          ? error.response?.data?.meta?.message || "Failed to fetch attendances"
          : "Failed to fetch attendances";
      set({ error: message, isLoading: false });
      throw error;
    }
  },

  getAttendanceDetail: async (
    token: string,
    id: string | number,
  ): Promise<AttendanceDetail> => {
    try {
      const response = await axios.get<{
        meta: any;
        response: AttendanceDetail;
      }>(`${API_BASE_URL}/absensi/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      return response.data.response;
    } catch (error) {
      const message =
        error instanceof AxiosError
          ? error.response?.data?.meta?.message ||
            "Failed to fetch attendance detail"
          : "Failed to fetch attendance detail";
      throw new Error(message);
    }
  },

  createAttendance: async (token: string, data: FormData) => {
    set({ isLoading: true, error: null });
    try {
      await axios.post(`${API_BASE_URL}/absensi`, data, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      const state = get();
      await state.fetchAttendances(
        token,
        state.currentPage,
        state.limit,
        state.selectedEmployeeId,
      );
    } catch (error) {
      const message =
        error instanceof AxiosError
          ? error.response?.data?.meta?.message || "Failed to create attendance"
          : "Failed to create attendance";
      set({ error: message, isLoading: false });
      throw error;
    }
  },

  setPage: (page: number) => set({ currentPage: page }),
  setLimit: (limit: number) => set({ limit, currentPage: 1 }),
  setSelectedEmployee: (employeeId?: string) => {
    set({ selectedEmployeeId: employeeId, currentPage: 1 });
  },

  getSummary: () => {
    const state = get();
    return { total: state.total };
  },
}));
