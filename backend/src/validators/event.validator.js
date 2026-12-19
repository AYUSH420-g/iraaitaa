import { z } from "zod";
import { MAX_PAST_EVENT_IMAGES_PER_LOCATION } from "../models/PastEvent.model.js";
import { isValidSafeImageUrl } from "../utils/url.js";

const DATE_ONLY_REGEX = /^\d{4}-\d{2}-\d{2}$/;

const optionalTrimmedString = (max) =>
  z.preprocess(
    (val) => (typeof val === "string" ? val.trim() || null : val ?? null),
    z.string().max(max).nullable().optional()
  );

const eventDateField = z
  .string({ required_error: "Event date is required" })
  .trim()
  .refine((val) => {
    if (!DATE_ONLY_REGEX.test(val)) return false;
    const parsed = new Date(`${val}T00:00:00.000Z`);
    return !Number.isNaN(parsed.getTime()) && parsed.toISOString().startsWith(val);
  }, "Enter a valid event date (YYYY-MM-DD)");

const baseEventFields = {
  name: z
    .string({ required_error: "Event name is required" })
    .trim()
    .min(2, "Event name must be at least 2 characters")
    .max(200),
  location: z
    .string({ required_error: "Event location is required" })
    .trim()
    .min(2, "Event location must be at least 2 characters")
    .max(300),
  eventDate: eventDateField,
  eventTime: z
    .string({ required_error: "Event time is required" })
    .trim()
    .min(1, "Event time is required")
    .max(100),
  description: optionalTrimmedString(2000),
  isActive: z.boolean().default(true),
};

export const createEventSchema = z.object(baseEventFields);
export const updateEventSchema = z.object(baseEventFields).partial();

export const pastEventImageInputSchema = z.object({
  imageUrl: z
    .string({ required_error: "Image URL is required" })
    .trim()
    .min(1, "Image URL is required")
    .max(500)
    .refine(
      isValidSafeImageUrl,
      "Image URL must be an uploaded image (/uploads/...), site image (/images/...), or valid http(s) URL"
    ),
  altText: optionalTrimmedString(255),
});

const pastEventImagesField = z
  .array(pastEventImageInputSchema, {
    required_error: "At least 1 photo is required for a past event location",
  })
  .min(1, "Upload at least 1 photo for this location")
  .max(
    MAX_PAST_EVENT_IMAGES_PER_LOCATION,
    `Maximum ${MAX_PAST_EVENT_IMAGES_PER_LOCATION} photos allowed per location`
  );

const basePastEventFields = {
  title: z
    .string({ required_error: "Event title is required" })
    .trim()
    .min(2, "Event title must be at least 2 characters")
    .max(200),
  location: z
    .string({ required_error: "Location is required" })
    .trim()
    .min(2, "Location must be at least 2 characters")
    .max(200),
  images: pastEventImagesField,
  displayOrder: z.coerce.number().int().min(0).default(0),
  isActive: z.boolean().default(true),
};

export const createPastEventSchema = z.object(basePastEventFields);
export const updatePastEventSchema = z.object(basePastEventFields).partial();
