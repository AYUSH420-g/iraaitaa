import { z } from "zod";

export const loginSchema = z.object({
  email: z
    .string({ required_error: "Email is required" })
    .trim()
    .toLowerCase()
    .email("Please enter a valid email address")
    .max(255),
  password: z
    .string({ required_error: "Password is required" })
    .min(1, "Password is required")
    .max(255),
  totpCode: z
    .string()
    .trim()
    .regex(/^\d{6}$/, "Google Authenticator code must be 6 digits")
    .optional()
    .or(z.literal("")),
});

export const verifyTotpSchema = z.object({
  code: z
    .string({ required_error: "Authenticator code is required" })
    .trim()
    .regex(/^\d{6}$/, "Please enter a valid 6-digit Google Authenticator code"),
});

export const disableTotpSchema = z.object({
  currentPassword: z
    .string({ required_error: "Current password is required" })
    .min(1, "Current password is required")
    .max(255),
  code: z
    .string({ required_error: "Authenticator code is required" })
    .trim()
    .regex(/^\d{6}$/, "Please enter a valid 6-digit Google Authenticator code"),
});
