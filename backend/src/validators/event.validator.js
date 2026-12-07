import { z } from "zod";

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
