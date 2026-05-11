"use client";

import { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useAttendanceStore } from "@/lib/stores/attendanceStore";
import { useAuthStore } from "@/lib/stores/authStore";
import { AttendanceDetail } from "@/types";
import { Spinner } from "@/components/ui/spinner";
import Image from "next/image";

interface AttendanceDetailModalProps {
  open: boolean;
  attendanceId: string | number | null;
  onOpenChange: (open: boolean) => void;
}

export default function AttendanceDetailModal({
  open,
  attendanceId,
  onOpenChange,
}: AttendanceDetailModalProps) {
  const { token } = useAuthStore();
  const { getAttendanceDetail } = useAttendanceStore();
  const [attendance, setAttendance] = useState<AttendanceDetail | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (open && attendanceId && token) {
      const fetchDetail = async () => {
        setIsLoading(true);
        try {
          const detail = await getAttendanceDetail(token, attendanceId);
          setAttendance(detail);
        } catch (error) {
          console.error("Failed to fetch attendance detail:", error);
        } finally {
          setIsLoading(false);
        }
      };

      fetchDetail();
    }
  }, [open, attendanceId, token, getAttendanceDetail]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Attendance Detail</DialogTitle>
          <DialogDescription>View attendance information</DialogDescription>
        </DialogHeader>

        {isLoading ? (
          <div className="flex justify-center py-8">
            <Spinner />
          </div>
        ) : attendance ? (
          <div className="space-y-6">
            {/* Employee Info */}
            <div>
              <h3 className="text-sm font-semibold text-foreground mb-3">
                Employee Information
              </h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-slate-400">Name:</span>
                  <span className="font-medium">
                    {attendance.karyawan?.name || "N/A"}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Email:</span>
                  <span className="font-medium text-blue-400 break-all">
                    {attendance.karyawan?.email || "N/A"}
                  </span>
                </div>
              </div>
            </div>

            {/* Attendance Info */}
            <div>
              <h3 className="text-sm font-semibold text-foreground mb-3">
                Attendance Information
              </h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-slate-400">Time:</span>
                  <span className="font-medium">
                    {new Date(attendance.datetime).toLocaleString()}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block mb-1">
                    Description:
                  </span>
                  <p className="bg-input/50 p-3 rounded-xl text-slate-200">
                    {attendance.deskripsi || "-"}
                  </p>
                </div>
              </div>
            </div>

            {/* Attachment */}
            {attendance.url && (
              <div>
                <h3 className="text-sm font-semibold text-foreground mb-3">
                  Attachment
                </h3>
                <a
                  href={`${process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:5000"}${attendance.url}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block cursor-pointer group"
                >
                  <div className="relative w-full h-48 bg-input/50 rounded-2xl overflow-hidden border border-border group-hover:border-primary/50 transition-colors">
                    <Image
                      src={`${process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:5000"}${attendance.url}`}
                      alt="Attendance attachment"
                      fill
                      className="object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors flex items-center justify-center">
                      <span className="text-white opacity-0 group-hover:opacity-100 transition-opacity text-xs font-medium bg-black/50 px-3 py-1 rounded-full">
                        View Original Image
                      </span>
                    </div>
                  </div>
                </a>
              </div>
            )}
          </div>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
