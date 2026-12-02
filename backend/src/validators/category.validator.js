import { z } from "zod";

const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

const optionalTrimmedString = (max) =>
  z.preprocess(
    (val) => (typeof val === "string" ? val.trim() || null : val ?? null),
    z.string().max(max).nullable().optional()
  );

const slugField = z
  .string()
  .trim()
  .toLowerCase()
  .regex(SLUG_REGEX, "Slug may contain lowercase letters, numbers, and hyphens")
  .max(140)
  .optional()
  .or(z.literal(""));

export const createCategorySchema = z.object({
  name: z
    .string({ required_error: "Category name is required" })
    .trim()
    .min(2, "Category name must be at least 2 characters")
    .max(120),
  slug: slugField,
  image: z
    .string({ required_error: "Category image is required" })
    .trim()
    .min(1, "Category image is required")
    .max(500),
  imageAlt: optionalTrimmedString(255),
  description: optionalTrimmedString(5000),
  displayOrder: z.coerce.number().int().min(0).default(0),
  isActive: z.boolean().default(true),
  seoTitle: optionalTrimmedString(255),
  metaDescription: optionalTrimmedString(500),
});

export const updateCategorySchema = createCategorySchema.partial().extend({
  name: createCategorySchema.shape.name.optional(),
  image: createCategorySchema.shape.image.optional(),
});

export const createSubcategorySchema = z.object({
  categoryId: z.coerce
    .number({ required_error: "Parent category is required" })
    .int()
    .positive("Select a valid parent category"),
  name: z
    .string({ required_error: "Subcategory name is required" })
    .trim()
    .min(2, "Subcategory name must be at least 2 characters")
    .max(120),
  slug: slugField,
  image: optionalTrimmedString(500),
  description: optionalTrimmedString(5000),
  displayOrder: z.coerce.number().int().min(0).default(0),
  isActive: z.boolean().default(true),
  seoTitle: optionalTrimmedString(255),
  metaDescription: optionalTrimmedString(500),
});

export const updateSubcategorySchema = createSubcategorySchema.partial();

export const reorderSchema = z.object({
  items: z
    .array(
      z.object({
        id: z.coerce.number().int().positive(),
        displayOrder: z.coerce.number().int().min(0),
      })
    )
    .min(1, "Provide at least one item to reorder"),
});

export const deleteSubcategorySchema = z.object({
  reassignToSubcategoryId: z.preprocess(
    (v) => (v === "" || v === undefined || v === null ? undefined : Number(v)),
    z.number().int().positive().optional()
  ),
});
