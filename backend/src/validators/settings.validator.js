import { z } from "zod";

function isValidHeroImageUrl(value) {
  if (typeof value !== "string") return false;
  const trimmed = value.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith("/uploads/") || trimmed.startsWith("/images/")) {
    return !trimmed.includes("..") && !/[<>"'`]/.test(trimmed);
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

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
      isValidHeroImageUrl,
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
