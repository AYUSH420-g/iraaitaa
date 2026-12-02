import { z } from "zod";

export const updateSiteStatusSchema = z.object({
  isSiteOnline: z.boolean({
    required_error: "isSiteOnline boolean is required",
  }),
  maintenanceMessage: z.preprocess(
    (val) => (typeof val === "string" ? val.trim() || null : val ?? null),
    z.string().max(1000).nullable().optional()
  ),
  currentPassword: z
    .string()
    .min(1)
    .max(255)
    .optional(),
});
