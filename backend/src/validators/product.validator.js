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

const optionalNullableNumber = z.preprocess(
  (val) => (val === "" || val === undefined || val === null ? null : Number(val)),
  z.number().nonnegative().nullable().optional()
);

const optionalStockQuantity = z.preprocess(
  (val) => (val === "" || val === undefined || val === null ? null : Number(val)),
  z.number().int().min(1).max(10).nullable().optional()
);

const optionalTrimmedString = (max) =>
  z.preprocess(
    (val) => (typeof val === "string" ? val.trim() || null : val ?? null),
    z.string().max(max).nullable().optional()
  );

export const productImageInputSchema = z.object({
  imageUrl: z
    .string()
    .trim()
    .min(1, "Image URL is required")
    .max(500)
    .refine(
      isValidSafeImageUrl,
      "Image URL must be an uploaded image (/uploads/...), site image (/images/...), or valid http(s) URL"
    ),
  altText: optionalTrimmedString(255),
  displayOrder: z.coerce.number().int().min(0).default(0),
  isPrimary: z.boolean().default(false),
});

const baseProductFields = {
  name: z
    .string({ required_error: "Product name is required" })
    .trim()
    .min(2, "Product name must be at least 2 characters")
    .max(200),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .regex(SLUG_REGEX, "Slug may contain lowercase letters, numbers, and hyphens")
    .max(220)
    .optional()
    .or(z.literal("")),
  sku: z
    .string({ required_error: "SKU is required" })
    .trim()
    .min(2, "SKU must be at least 2 characters")
    .max(80),
  categoryId: objectIdField("Category"),
  subcategoryId: objectIdField("Subcategory"),
  price: z.coerce
    .number({ required_error: "Price is required" })
    .positive("Price must be greater than zero")
    .max(100000000, "Price exceeds maximum allowed value"),
  originalPrice: optionalNullableNumber,
  shortDescription: optionalTrimmedString(500),
  description: z
    .string({ required_error: "Full description is required" })
    .trim()
    .min(5, "Description must be at least 5 characters")
    .max(10000),
  metalType: optionalTrimmedString(120),
  purity: optionalTrimmedString(80),
  weight: optionalNullableNumber,
  weightUnit: z.preprocess(
    (val) => (typeof val === "string" && val.trim() ? val.trim() : "g"),
    z.string().max(20)
  ),
  size: optionalTrimmedString(120),
  gemstone: optionalTrimmedString(160),
  careInstructions: optionalTrimmedString(5000),
  availability: z
    .enum(["IN_STOCK", "MADE_TO_ORDER", "OUT_OF_STOCK"])
    .default("IN_STOCK"),
  stockQuantity: optionalStockQuantity,
  isActive: z.boolean().default(true),
  isFeatured: z.boolean().default(false),
  isNewArrival: z.boolean().default(false),
  isBestSeller: z.boolean().default(false),
  isTopRated: z.boolean().default(false),
  isTrending: z.boolean().default(false),
  customTags: z
    .array(z.string().trim().min(1).max(40))
    .max(20)
    .optional()
    .default([]),
  displayOrder: z.coerce.number().int().min(0).default(0),
  seoTitle: optionalTrimmedString(255),
  metaDescription: optionalTrimmedString(500),
  images: z.array(productImageInputSchema).max(15).default([]),
};

function validateOriginalPrice(data, ctx) {
  if (
    typeof data.originalPrice === "number" &&
    data.originalPrice > 0 &&
    data.originalPrice < data.price
  ) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["originalPrice"],
      message: "Original price must be greater than or equal to selling price",
    });
  }
}

export const createProductSchema = z
  .object(baseProductFields)
  .superRefine(validateOriginalPrice);

export const updateProductSchema = z
  .object(baseProductFields)
  .superRefine(validateOriginalPrice);

export const updateProductStatusSchema = z.object({
  isActive: z.boolean(),
});

export const productListQuerySchema = z.object({
  search: z.string().trim().max(120).optional().default(""),
  categoryId: optionalObjectIdField,
  subcategoryId: optionalObjectIdField,
  status: z.enum(["all", "active", "inactive"]).optional().default("all"),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
});
