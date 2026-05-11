"use client";

import { useEffect, useState } from "react";
import DashboardLayout from "@/app/dashboard-layout";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useAttendanceStore } from "@/lib/stores/attendanceStore";
import { useAuthStore } from "@/lib/stores/authStore";
import AttendanceTable from "@/components/AttendanceTable";
import AttendanceDetailModal from "@/components/AttendanceDetailModal";
import CreateAttendanceModal from "@/components/CreateAttendanceModal";
import { Plus } from "lucide-react";

export default function DashboardPage() {
  const { role, user, token } = useAuthStore();
  const {
    attendances,
    total,
    isLoading,
    currentPage,
    limit,
    fetchAttendances,
    setPage,
    setLimit,
  } = useAttendanceStore();

  const [selectedAttendanceId, setSelectedAttendanceId] = useState<
    number | null
  >(null);
  const [detailModalOpen, setDetailModalOpen] = useState(false);
  const [createModalOpen, setCreateModalOpen] = useState(false);

  useEffect(() => {
    if (token) {
      fetchAttendances(token, currentPage, limit, undefined, true);
    }
  }, [token, currentPage, limit, fetchAttendances]);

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

  const handleCreateModalClose = () => {
    setCreateModalOpen(false);
  };

  return (
    <DashboardLayout>
      <div className="p-8 space-y-8">
        {/* Welcome Section */}
        <div>
          <h1 className="text-3xl font-bold text-foreground">
            Welcome, {user?.name || (role === "admin" ? "Admin" : "Karyawan")}!
          </h1>

          <p className="text-muted-foreground mt-2">
            Here's your attendance overview
          </p>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Total Attendance
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{total}</div>
              <p className="text-xs text-muted-foreground mt-1">records</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                This Month
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{attendances.length}</div>
              <p className="text-xs text-muted-foreground mt-1">current page</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Role
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold capitalize">{role}</div>
              <p className="text-xs text-muted-foreground mt-1">
                your position
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Attendance Records Section */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
            <div>
              <CardTitle>Attendance Records</CardTitle>
              <CardDescription>Your attendance history</CardDescription>
            </div>

            <Button onClick={() => setCreateModalOpen(true)} className="gap-2">
              <Plus className="h-4 w-4" />
              Create Attendance
            </Button>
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
      <CreateAttendanceModal
        open={createModalOpen}
        onOpenChange={handleCreateModalClose}
      />
    </DashboardLayout>
  );
}
