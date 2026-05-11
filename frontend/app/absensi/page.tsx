"use client";

import { useEffect, useState } from "react";
import DashboardLayout from "@/app/dashboard-layout";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useAttendanceStore } from "@/lib/stores/attendanceStore";
import { useEmployeeStore } from "@/lib/stores/employeeStore";
import { useAuthStore } from "@/lib/stores/authStore";
import AttendanceTable from "@/components/AttendanceTable";
import AttendanceDetailModal from "@/components/AttendanceDetailModal";

export default function AbsensiPage() {
  // 'role' dihapus dari sini karena middleware sudah memastikan hanya admin yang bisa ke halaman ini
  const { token } = useAuthStore();
  const {
    attendances,
    total,
    isLoading,
    currentPage,
    limit,
    selectedEmployeeId,
    fetchAttendances,
    setPage,
    setLimit,
    setSelectedEmployee,
  } = useAttendanceStore();

  const { employees, fetchEmployees } = useEmployeeStore();

  const [selectedAttendanceId, setSelectedAttendanceId] = useState<
    number | null
  >(null);
  const [detailModalOpen, setDetailModalOpen] = useState(false);

  useEffect(() => {
    if (token) {
      fetchEmployees(token, 1, 1000); // Fetch all employees for filter
      fetchAttendances(token, currentPage, limit, selectedEmployeeId);
    }
  }, [
    token,
    currentPage,
    limit,
    selectedEmployeeId,
    fetchAttendances,
    fetchEmployees,
  ]);

  const handleRowClick = (id: number) => {
    setSelectedAttendanceId(id);
    setDetailModalOpen(true);
  };

  const handlePageChange = (page: number) => {
    setPage(page);
  };

  const handleLimitChange = (newLimit: number) => {
    setLimit(newLimit);
  };

  const handleEmployeeFilterChange = (employeeId: string) => {
    setSelectedEmployee(employeeId === "all" ? undefined : employeeId);
  };

  return (
    <DashboardLayout>
      <div className="p-8 space-y-8">
        {/* Header */}
        <div>
          {/* ✅ Ubah text-slate-900 menjadi text-foreground */}
          <h1 className="text-3xl font-bold text-foreground">
            Attendance Records
          </h1>
          {/* ✅ Ubah text-slate-600 menjadi text-muted-foreground */}
          <p className="text-muted-foreground mt-2">
            View all employee attendance records
          </p>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card>
            <CardHeader className="pb-3">
              {/* ✅ Gunakan font-medium biasa untuk title, warnanya diurus komponen Card */}
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Total Records
              </CardTitle>
            </CardHeader>
            <CardContent>
              {/* ✅ Hapus class text spesifik, biarkan komponen yang mengatur */}
              <div className="text-3xl font-bold">{total}</div>
              <p className="text-xs text-muted-foreground mt-1">
                attendance records
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                This Page
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{attendances.length}</div>
              <p className="text-xs text-muted-foreground mt-1">
                records on this page
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Attendance Records Section */}
        <Card>
          <CardHeader>
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div>
                <CardTitle>Attendance Records</CardTitle>
                <CardDescription>
                  All employee attendance history
                </CardDescription>
              </div>
              <div className="w-full md:w-48">
                <Select
                  value={
                    selectedEmployeeId ? String(selectedEmployeeId) : "all"
                  }
                  onValueChange={handleEmployeeFilterChange}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Filter by employee" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Employees</SelectItem>
                    {employees.map((employee) => (
                      <SelectItem key={employee.id} value={String(employee.id)}>
                        {employee.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <AttendanceTable
              attendances={attendances}
              total={total}
              currentPage={currentPage}
              limit={limit}
              isLoading={isLoading}
              onPageChange={handlePageChange}
              onLimitChange={handleLimitChange}
              onRowClick={handleRowClick}
            />
          </CardContent>
        </Card>
      </div>

      {/* Modals */}
      <AttendanceDetailModal
        open={detailModalOpen}
        attendanceId={selectedAttendanceId}
        onOpenChange={setDetailModalOpen}
      />
    </DashboardLayout>
  );
}
