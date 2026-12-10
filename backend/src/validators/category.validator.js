import { z } from "zod";
import { isValidObjectId } from "../models/helpers.js";
import { isValidSafeImageUrl } from "../utils/url.js";

const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

const objectIdField = (label) =>
  z
    .string({ required_error: `${label} is required` })
    .trim()
    .refine(isValidObjectId, `Select a valid ${label.toLowerCase()}`);

const optionalObjectIdField = z.preprocess(
  (v) => (v === "" || v === undefined || v === null ? undefined : String(v).trim()),
  z.string().refine(isValidObjectId, "Invalid identifier").optional()
);

const optionalTrimmedString = (max) =>
  z.preprocess(
    (val) => (typeof val === "string" ? val.trim() || null : val ?? null),
    z.string().max(max).nullable().optional()
  );

const optionalSafeImageUrl = z.preprocess(
  (val) => (typeof val === "string" ? val.trim() || null : val ?? null),
  z
    .string()
    .max(500)
    .refine(
      isValidSafeImageUrl,
      "Image URL must be an uploaded image (/uploads/...), site image (/images/...), or valid http(s) URL"
    )
    .nullable()
    .optional()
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
  image: optionalSafeImageUrl,
  imageAlt: optionalTrimmedString(255),
  description: optionalTrimmedString(5000),
  displayOrder: z.coerce.number().int().min(0).default(0),
  isActive: z.boolean().default(true),
  seoTitle: optionalTrimmedString(255),
  metaDescription: optionalTrimmedString(500),
});

export const updateCategorySchema = createCategorySchema.partial().extend({
  name: createCategorySchema.shape.name.optional(),
  image: optionalSafeImageUrl,
});

export const createSubcategorySchema = z.object({
  categoryId: objectIdField("Parent category"),
  name: z
    .string({ required_error: "Subcategory name is required" })
    .trim()
    .min(2, "Subcategory name must be at least 2 characters")
    .max(120),
  slug: slugField,
  image: optionalSafeImageUrl,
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
        id: objectIdField("Item ID"),
        displayOrder: z.coerce.number().int().min(0),
      })
    )
    .min(1, "Provide at least one item to reorder"),
});

export const deleteSubcategorySchema = z.object({
  reassignToSubcategoryId: optionalObjectIdField,
});
