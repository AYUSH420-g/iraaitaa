import { z } from "zod";
import { isValidSafeImageUrl } from "../utils/url.js";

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

export const heroImageItemSchema = z.object({
  imageUrl: z
    .string({ required_error: "Image URL is required" })
    .trim()
    .min(1, "Image URL is required")
    .max(1000, "Image URL must be at most 1000 characters")
    .refine(
      isValidSafeImageUrl,
      "Image URL must be an uploaded image (/uploads/...), site image (/images/...), or valid http(s) URL"
    ),
  altText: z.preprocess(
    (val) => (typeof val === "string" ? val.trim() : ""),
    z.string().max(255, "Alt text must be at most 255 characters")
  ),
});

export const updateHeroImagesSchema = z.object({
  heroImages: z
    .array(heroImageItemSchema)
    .length(3, "Exactly 3 homepage slider images are required"),
});

export const addCustomTagSchema = z.object({
  tag: z
    .string({ required_error: "Tag name is required" })
    .trim()
    .min(1, "Tag name is required")
    .max(40, "Tag name must be at most 40 characters"),
});

export const deleteCustomTagSchema = addCustomTagSchema;

export const updateWelcomePopupSchema = z
  .object({
    isEnabled: z.boolean().default(true),
    imageUrl: z.preprocess(
      (val) => (typeof val === "string" ? val.trim() : ""),
      z.string().max(1000, "Image URL must be at most 1000 characters")
    ),
  })
  .superRefine((data, ctx) => {
    if (data.imageUrl && !isValidSafeImageUrl(data.imageUrl)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["imageUrl"],
        message:
          "Image URL must be an uploaded image (/uploads/...), site image (/images/...), or valid http(s) URL",
      });
    }
  });
