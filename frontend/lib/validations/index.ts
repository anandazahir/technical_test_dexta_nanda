import { z } from "zod";

// Login Schema
export const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(1, "Password is required"),
});

export type LoginFormData = z.infer<typeof loginSchema>;

// Reset Password Schema
export const resetPasswordSchema = z
  .object({
    oldPassword: z.string().min(1, "Old password is required"),
    newPassword: z
      .string()
      .min(6, "New password must be at least 6 characters"),
    confirmPassword: z.string().min(1, "Confirm password is required"),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Passwords don't match",
    path: ["confirmPassword"],
  });

export type ResetPasswordFormData = z.infer<typeof resetPasswordSchema>;

// Create Attendance Schema
const ACCEPTED_IMAGE_TYPES = ["image/jpeg", "image/jpg", "image/png"];
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB

export const createAttendanceSchema = z.object({
  description: z.string().min(1, "Description is required"),
  photo: z
    .any()
    .refine((files) => files?.length > 0, "Photo is required")
    .refine(
      (files) => files?.[0]?.size <= MAX_FILE_SIZE,
      `Max file size is 5MB.`,
    )
    .refine(
      (files) => ACCEPTED_IMAGE_TYPES.includes(files?.[0]?.type),
      ".jpg, .jpeg, and .png files are accepted.",
    ),
});

export type CreateAttendanceFormData = z.infer<typeof createAttendanceSchema>;
// Create Employee Schema
export const createEmployeeSchema = z.object({
  name: z.string().min(1, "Name is required").max(100, "Name is too long"),
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  role: z.enum(["admin", "karyawan"] as const, {
    message: "Role is required",
  }),
});

export type CreateEmployeeFormData = z.infer<typeof createEmployeeSchema>;

// Update Employee Schema
export const updateEmployeeSchema = z.object({
  name: z.string().min(1, "Name is required").max(100, "Name is too long"),
  email: z.string().email("Invalid email address"),
  role: z.enum(["admin", "karyawan"] as const, {
    message: "Role is required",
  }),
});

export type UpdateEmployeeFormData = z.infer<typeof updateEmployeeSchema>;
