import { z } from "zod";

const phoneField = z
  .string({ required_error: "Phone number is required" })
  .trim()
  .min(7, "Please enter a valid phone number")
  .max(30, "Phone number is too long")
  .refine((val) => {
    const digits = val.replace(/\D/g, "");
    return digits.length >= 7 && digits.length <= 15;
  }, "Phone number must contain between 7 and 15 digits");

export const createBlockedNumberSchema = z.object({
  phone: phoneField,
  reason: z.string().trim().max(300, "Reason is too long").optional().default(""),
});

export const checkBlockedNumberSchema = z.object({
  phone: z
    .string({ required_error: "Phone number is required" })
    .trim()
    .refine(
      (val) => val.replace(/\D/g, "").length === 10,
      "Please enter a valid 10-digit phone number"
    ),
});
