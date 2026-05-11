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
import { useEmployeeStore } from "@/lib/stores/employeeStore";
import { useAuthStore } from "@/lib/stores/authStore";
import EmployeeTable from "@/components/EmployeeTable";
import EmployeeDetailModal from "@/components/EmployeeDetailModal";
import CreateEmployeeModal from "@/components/CreateEmployeeModal";
import { Plus } from "lucide-react";
import { Employee } from "@/types";

export default function KaryawanPage() {
  // 'role' dihapus karena sudah diurus oleh middleware
  const { token } = useAuthStore();
  const {
    employees,
    total,
    isLoading,
    currentPage,
    limit,
    fetchEmployees,
    setPage,
    setLimit,
  } = useEmployeeStore();

  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(
    null,
  );
  const [detailModalOpen, setDetailModalOpen] = useState(false);
  const [createModalOpen, setCreateModalOpen] = useState(false);

  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    if (token) {
      // ✅ Sertakan searchQuery saat memanggil data
      fetchEmployees(token, currentPage, limit, searchQuery);
    }
  }, [token, currentPage, limit, searchQuery, fetchEmployees]);

  const handleRowClick = (employee: Employee) => {
    setSelectedEmployee(employee);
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
  const handleSearch = (query: string) => {
    setSearchQuery(query);
    setPage(1); // ✅ Reset ke halaman pertama setiap kali mencari nama
  };

  return (
    <DashboardLayout>
      <div className="p-8 space-y-8">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-foreground">
            Employee Management
          </h1>
          <p className="text-muted-foreground mt-2">
            Manage all employees in the system
          </p>
        </div>

        {/* Employee List */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
            <div>
              <CardTitle>Employees</CardTitle>
              <CardDescription>Total employees: {total}</CardDescription>
            </div>
            <Button onClick={() => setCreateModalOpen(true)} className="gap-2">
              <Plus className="h-4 w-4" />
              Create Employee
            </Button>
          </CardHeader>
          <CardContent>
            <EmployeeTable
              employees={employees}
              total={total}
              currentPage={currentPage}
              limit={limit}
              isLoading={isLoading}
              onPageChange={handlePageChange}
              onLimitChange={handleLimitChange}
              onRowClick={handleRowClick}
              onSearch={handleSearch}
            />
          </CardContent>
        </Card>
      </div>

      {/* Modals */}
      <EmployeeDetailModal
        open={detailModalOpen}
        employee={selectedEmployee}
        onOpenChange={setDetailModalOpen}
      />
      <CreateEmployeeModal
        open={createModalOpen}
        onOpenChange={handleCreateModalClose}
      />
    </DashboardLayout>
  );
}
