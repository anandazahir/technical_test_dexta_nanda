"use client";

import { useEffect, useState } from "react";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useEmployeeStore } from "@/lib/stores/employeeStore";
import { useAuthStore } from "@/lib/stores/authStore";
import {
  updateEmployeeSchema,
  type UpdateEmployeeFormData,
} from "@/lib/validations";
import { Employee } from "@/types";
import { Spinner } from "@/components/ui/spinner";
import { toast } from "sonner";

interface EmployeeDetailModalProps {
  open: boolean;
  employee: Employee | null;
  onOpenChange: (open: boolean) => void;
}

export default function EmployeeDetailModal({
  open,
  employee,
  onOpenChange,
}: EmployeeDetailModalProps) {
  const { token } = useAuthStore();
  const { updateEmployee, deleteEmployee, isLoading } = useEmployeeStore();
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const form = useForm<UpdateEmployeeFormData>({
    resolver: zodResolver(updateEmployeeSchema),
    defaultValues: {
      name: "",
      email: "",
      role: "karyawan",
    },
  });

  useEffect(() => {
    if (employee) {
      form.reset({
        name: employee.name,
        email: employee.email,
        role: employee.role,
      });
    }
  }, [employee, form]);

  const onSubmit = async (data: UpdateEmployeeFormData) => {
    if (!token || !employee) return;

    try {
      await updateEmployee(token, employee.id, data);
      onOpenChange(false);
      toast.success("Employee updated successfully", {
        position: "top-center",
      });
    } catch (error) {
      console.error("Failed to update employee:", error);
      const errorMessage =
        useEmployeeStore.getState().error || "Failed to update employee";

      toast.error(errorMessage, { position: "top-center" });
    }
  };

  const handleDelete = async () => {
    if (!token || !employee) return;

    setIsDeleting(true);
    try {
      await deleteEmployee(token, employee.id);
      setShowDeleteConfirm(false);
      onOpenChange(false);
      toast.success("Employee deleted successfully", {
        position: "top-center",
      });
    } catch (error) {
      console.error("Failed to delete employee:", error);
      const errorMessage =
        useEmployeeStore.getState().error || "Failed to delete employee";
      toast.error(errorMessage, { position: "top-center" });
    } finally {
      setIsDeleting(false);
    }
  };

  if (!employee) return null;

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Employee Details</DialogTitle>
            <DialogDescription>
              View and edit employee information
            </DialogDescription>
          </DialogHeader>

          {isLoading ? (
            <div className="flex justify-center py-8">
              <Spinner />
            </div>
          ) : (
            <Form {...form}>
              <form
                onSubmit={form.handleSubmit(onSubmit)}
                className="space-y-6"
              >
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Name</FormLabel>
                      <FormControl>
                        <Input {...field} disabled={isLoading} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Email</FormLabel>
                      <FormControl>
                        <Input type="email" {...field} disabled={isLoading} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="role"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Role</FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        value={field.value}
                        disabled={isLoading}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select a role" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="karyawan">Karyawan</SelectItem>
                          <SelectItem value="admin">Admin</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <DialogFooter className="gap-2 pt-4">
                  <Button
                    type="button"
                    variant="destructive"
                    onClick={() => setShowDeleteConfirm(true)}
                    disabled={isLoading || isDeleting}
                  >
                    Delete
                  </Button>
                  <div className="flex gap-2 ml-auto">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => onOpenChange(false)}
                      disabled={isLoading || isDeleting}
                    >
                      Cancel
                    </Button>
                    <Button type="submit" disabled={isLoading || isDeleting}>
                      {isLoading ? "Updating..." : "Update"}
                    </Button>
                  </div>
                </DialogFooter>
              </form>
            </Form>
          )}
        </DialogContent>
      </Dialog>

      <AlertDialog open={showDeleteConfirm} onOpenChange={setShowDeleteConfirm}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this data? This action cannot be
              undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="flex gap-2 justify-end">
            <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              disabled={isDeleting}
              className="bg-red-600 hover:bg-red-700"
            >
              {isDeleting ? "Deleting..." : "Delete"}
            </AlertDialogAction>
          </div>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
