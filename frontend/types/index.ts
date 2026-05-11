export interface LoginRequest {
  email: string;
  password: string;
}

export interface AuthResponse {
  response: {
    access_token: string;
    role: "admin" | "karyawan";
  };
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: "admin" | "karyawan";
  created_at: string;
  updated_at: string;
}

export interface Employee {
  id: string;
  name: string;
  email: string;
  role: "admin" | "karyawan";
  created_at: string;
  updated_at: string;
}

export interface CreateEmployeeRequest {
  name: string;
  email: string;
  password: string;
  role: "admin" | "karyawan";
}

export interface UpdateEmployeeRequest {
  name: string;
  email: string;
  role: "admin" | "karyawan";
}

export interface Attendance {
  id: number;
  datetime: string;
  url: string;
  deskripsi: string;
  karyawan: {
    id: number;
    name: string;
    email?: string;
  };
  createdAt: string;
}

export interface AttendanceDetail extends Attendance {}

export interface CreateAttendanceRequest {
  deskripsi: string; // Disesuaikan dengan penamaan API
  photo?: File;
}

// Metadata dari API
export interface MetaResponse {
  status: number;
  type: string;
  error_code?: string | null;
  developer_message: string;
  message: string;
  timestamp: string;
}

export interface PaginatedResponse<T> {
  meta: MetaResponse;
  response: T[];
  current_page: number;
  total_page: number;
  total_current_data: number;
  total_data: number;
  limit?: number;
}

export interface ResetPasswordRequest {
  passwordLama: string;
  passwordBaru: string;
}
