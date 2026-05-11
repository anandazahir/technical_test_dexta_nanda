"use client";

import { useRef, useState, useEffect, DragEvent, ChangeEvent } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useAttendanceStore } from "@/lib/stores/attendanceStore";
import { useAuthStore } from "@/lib/stores/authStore";
import {
  createAttendanceSchema,
  type CreateAttendanceFormData,
} from "@/lib/validations";
import { Image as ImageIcon, Upload, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

interface CreateAttendanceModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function CreateAttendanceModal({
  open,
  onOpenChange,
}: CreateAttendanceModalProps) {
  const { token } = useAuthStore();
  const { createAttendance, isLoading } = useAttendanceStore();
  const fileInputRef = useRef<HTMLInputElement>(null);

  // State untuk pratinjau gambar dan status seret
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const form = useForm<CreateAttendanceFormData>({
    resolver: zodResolver(createAttendanceSchema),
    defaultValues: {
      description: "",
    },
  });

  // Bersihkan URL pratinjau untuk mencegah kebocoran memori
  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  // Fungsi utilitas untuk membuat FileList tiruan dari File tunggal
  const createFileList = (file: File): FileList => {
    const dataTransfer = new DataTransfer();
    dataTransfer.items.add(file);
    return dataTransfer.files;
  };

  const onSubmit = async (data: CreateAttendanceFormData) => {
    if (!token) return;

    try {
      const formData = new FormData();
      formData.append("description", data.description);
      if (data.photo && data.photo.length > 0) {
        formData.append("photo", data.photo[0]);
      }
      console.log("File to upload:", formData.get("photo"));
      await createAttendance(token, formData);
      form.reset();
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
        setPreviewUrl(null);
      }
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
      onOpenChange(false);
      toast.success("Attendance created successfully", {
        position: "top-center",
      });
    } catch (error) {
      console.error("Failed to create attendance:", error);
      const errorMessage =
        useAttendanceStore.getState().error || "Failed to create attendance";
      toast.error(errorMessage, { position: "top-center" });
    }
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      const file = files[0];
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }

      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
      form.setValue("photo", files, { shouldValidate: true });
    }
  };

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (isLoading || previewUrl) return;
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);

    if (isLoading || previewUrl) return;

    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      const file = files[0];
      if (!["image/jpeg", "image/png", "image/jpg"].includes(file.type)) {
        form.setError("photo", {
          type: "manual",
          message: "Only .jpg, .jpeg, and .png files are accepted.",
        });
        return;
      }

      // Validasi ukuran file secara kustom
      if (file.size > 5 * 1024 * 1024) {
        form.setError("photo", {
          type: "manual",
          message: "Max file size is 5MB.",
        });
        return;
      }

      // Bersihkan URL pratinjau sebelumnya jika ada
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }

      const url = URL.createObjectURL(file);
      setPreviewUrl(url);

      // Buat FileList tiruan agar kompatibel dengan skema Zod dan logika backend
      const fileList = createFileList(file);
      form.setValue("photo", fileList, { shouldValidate: true });
    }
  };

  const removeFile = () => {
    if (isLoading) return;
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
      setPreviewUrl(null);
    }
    form.setValue("photo", undefined, { shouldValidate: true });
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Create Attendance</DialogTitle>
          <DialogDescription>Record your attendance</DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Enter attendance description"
                      {...field}
                      disabled={isLoading}
                      className="resize-none"
                      rows={3}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="photo"
              render={() => (
                <FormItem>
                  <FormLabel>Attachment (Photo)</FormLabel>
                  <FormControl>
                    <div
                      className={cn(
                        "relative flex flex-col items-center justify-center gap-4 rounded-lg border-2 border-dashed p-6 text-center transition-colors",
                        isDragging
                          ? "border-primary bg-primary/10"
                          : "border-muted-foreground/30",
                        isLoading
                          ? "opacity-50 cursor-not-allowed"
                          : "cursor-pointer hover:border-primary",
                        previewUrl ? "p-1" : "", // Sedikit pading jika ada pratinjau
                      )}
                      // Trigger input file saat diklik, jika tidak sedang loading dan belum ada pratinjau
                      onClick={() =>
                        !isLoading &&
                        !previewUrl &&
                        fileInputRef.current?.click()
                      }
                      onDragOver={handleDragOver}
                      onDragLeave={handleDragLeave}
                      onDrop={handleDrop}
                    >
                      {previewUrl ? (
                        // Tampilkan pratinjau gambar
                        <div className="relative h-40 w-full rounded-md border p-1">
                          <img
                            src={previewUrl}
                            alt="Attendance Photo Preview"
                            className="h-full w-full rounded object-cover"
                          />
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="absolute right-1 top-1 h-6 w-6 rounded-full bg-destructive/80 text-destructive-foreground hover:bg-destructive"
                            onClick={(e) => {
                              e.stopPropagation(); // Mencegah memicu onClick di div induk
                              removeFile();
                            }}
                            disabled={isLoading}
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        </div>
                      ) : (
                        // Tampilkan area unggahan visual
                        <div className="flex flex-col items-center justify-center gap-2">
                          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-muted">
                            <ImageIcon className="h-6 w-6 text-muted-foreground" />
                          </div>
                          <p className="text-sm text-muted-foreground">
                            <span className="font-semibold">
                              Drag & drop image
                            </span>{" "}
                            or{" "}
                            <span className="text-primary font-medium hover:underline">
                              click to upload
                            </span>
                          </p>
                          <p className="text-xs text-muted-foreground">
                            PNG, JPG, JPEG (Max 5MB)
                          </p>
                        </div>
                      )}

                      {/* Input file yang disembunyikan masih digunakan */}
                      <Input
                        ref={fileInputRef}
                        type="file"
                        accept="image/jpeg,image/png,image/jpg"
                        disabled={isLoading || !!previewUrl} // Matikan jika sudah ada pratinjau
                        onChange={handleFileChange}
                        className="hidden"
                      />
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  onOpenChange(false);
                  // Jangan bersihkan form saat batal, hanya tutup modal
                }}
                disabled={isLoading}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={isLoading}>
                {isLoading ? "Creating..." : "Create"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
