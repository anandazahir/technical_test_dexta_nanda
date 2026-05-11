"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuthStore } from "@/lib/stores/authStore";
// ✅ Tambahkan icon ClipboardList agar menu Absensi punya icon berbeda dari Dashboard
import { BarChart3, Users, ClipboardList } from "lucide-react";
import { cn } from "@/lib/utils";

// ✅ Item pertama yang kosong dan error sudah dihapus
const MENU_ITEMS = [
  {
    label: "Dashboard",
    href: "/dashboard",
    icon: BarChart3,
    roles: ["admin", "karyawan"],
  },
  {
    label: "Karyawan",
    href: "/karyawan",
    icon: Users,
    roles: ["admin"],
  },
  {
    label: "Absensi",
    href: "/absensi",
    icon: ClipboardList, // ✅ Icon diubah agar tidak kembar dengan dashboard
    roles: ["admin"],
  },
];

export default function Sidebar() {
  const pathname = usePathname();
  const { role } = useAuthStore();
  const visibleItems = MENU_ITEMS.filter((item) =>
    item.roles.includes(role || "karyawan"),
  );

  return (
    <aside className="w-64 bg-sidebar border-r border-sidebar-border text-sidebar-foreground h-screen sticky top-0 flex-shrink-0">
      <nav className="p-6 space-y-2">
        {/* Header / Logo */}
        <Link
          href={"/dashboard"}
          className={cn(
            "flex items-center gap-3 px-4 py-3 mb-6 rounded-lg transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
          )}
        >
          <h1 className="text-lg font-extrabold tracking-tight">
            WFH ATTENDANCE
          </h1>
        </Link>

        {/* Menu Links */}
        <div className="space-y-1">
          {visibleItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;

            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 px-4 py-3 rounded-lg transition-colors font-medium",
                  isActive
                    ? "bg-sidebar-primary text-sidebar-primary-foreground"
                    : "text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
                )}
              >
                <Icon className="h-5 w-5" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </aside>
  );
}
