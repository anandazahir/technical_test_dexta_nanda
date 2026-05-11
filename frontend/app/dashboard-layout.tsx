"use client";

import { useEffect } from "react";
import { useAuthStore } from "@/lib/stores/authStore";
import Navbar from "@/components/Navbar";
import Sidebar from "@/components/Sidebar";
import Cookies from "js-cookie";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { setToken, setRole, fetchProfile, token, user } = useAuthStore();

  useEffect(() => {
    const savedToken = Cookies.get("token");
    const savedRole = Cookies.get("role");
    if (savedToken && !token) {
      setToken(savedToken);
      setRole(savedRole as "admin" | "karyawan");
    }
  }, [setToken, setRole, token]);

  useEffect(() => {
    if (token && !user) {
      fetchProfile();
    }
  }, [token, user, fetchProfile]);

  return (
    <div className="flex h-screen overflow-hidden bg-background text-foreground">
      <Sidebar />

      <div className="flex-1 flex flex-col min-w-0">
        <Navbar />
        <main className="flex-1 overflow-y-auto bg-muted/10 p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
