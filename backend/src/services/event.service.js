import { Event } from "../models/Event.model.js";
import {
  MAX_PAST_EVENT_IMAGES_PER_LOCATION,
  MAX_PAST_EVENT_LOCATIONS,
  PastEvent,
} from "../models/PastEvent.model.js";
import { isValidObjectId } from "../models/helpers.js";
import { recordAuditLog } from "../utils/audit.js";
import { BadRequestError, NotFoundError } from "../utils/errors.js";
import { safeRemoveUploadedAsset } from "./upload.service.js";

function parseUtcMidnight(dateStr) {
  return new Date(`${dateStr}T00:00:00.000Z`);
}

function getTodayUtcMidnight() {
  const now = new Date();
  return new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()));
}

function formatDateOnly(dateValue) {
  const d = new Date(dateValue);
  if (Number.isNaN(d.getTime())) return "";
  return d.toISOString().slice(0, 10);
}

function serializeEvent(event) {
  return {
    id: String(event._id),
    name: event.name,
    location: event.location,
    eventDate: formatDateOnly(event.eventDate),
    eventTime: event.eventTime,
    description: event.description ?? null,
    isActive: Boolean(event.isActive),
    createdAt: event.createdAt,
    updatedAt: event.updatedAt,
  };
}

export async function listAdminEvents() {
  const events = await Event.find().sort({ eventDate: 1, createdAt: -1 }).lean();
  return events.map(serializeEvent);
}

export async function createAdminEvent(data, adminId) {
  const created = await Event.create({
    name: data.name,
    location: data.location,
    eventDate: parseUtcMidnight(data.eventDate),
    eventTime: data.eventTime,
    description: data.description ?? null,
    isActive: data.isActive ?? true,
  });

  await recordAuditLog({
    adminId,
    action: "EVENT_CREATED",
    entityType: "Event",
    entityId: String(created._id),
    details: {
      name: created.name,
      location: created.location,
      eventDate: formatDateOnly(created.eventDate),
      eventTime: created.eventTime,
    },
  });

  return serializeEvent(created);
}

export async function updateAdminEvent(id, data, adminId) {
  if (!isValidObjectId(String(id))) {
    throw new BadRequestError("Invalid event ID");
  }

  const existing = await Event.findById(id);
  if (!existing) {
    throw new NotFoundError("Event not found");
  }

  if (data.name !== undefined) existing.name = data.name;
  if (data.location !== undefined) existing.location = data.location;
  if (data.eventDate !== undefined) {
    existing.eventDate = parseUtcMidnight(data.eventDate);
  }
  if (data.eventTime !== undefined) existing.eventTime = data.eventTime;
  if (data.description !== undefined) existing.description = data.description;
  if (data.isActive !== undefined) existing.isActive = data.isActive;

  await existing.save();

  await recordAuditLog({
    adminId,
    action: "EVENT_UPDATED",
    entityType: "Event",
    entityId: String(id),
    details: {
      name: existing.name,
      location: existing.location,
      eventDate: formatDateOnly(existing.eventDate),
      eventTime: existing.eventTime,
    },
  });

  return serializeEvent(existing);
}

export async function deleteAdminEvent(id, adminId) {
  if (!isValidObjectId(String(id))) {
    throw new BadRequestError("Invalid event ID");
  }

  const existing = await Event.findById(id);
  if (!existing) {
    throw new NotFoundError("Event not found");
  }

  await Event.deleteOne({ _id: id });

  await recordAuditLog({
    adminId,
    action: "EVENT_DELETED",
    entityType: "Event",
    entityId: String(id),
    details: { name: existing.name },
  });

  return { deletedId: String(id) };
}

export async function getPublicUpcomingEvents() {
  const today = getTodayUtcMidnight();
  const events = await Event.find({
    isActive: true,
    eventDate: { $gte: today },
  })
    .sort({ eventDate: 1, createdAt: 1 })
    .lean();

  return events.map(serializeEvent);
}

function normalizePastEventImages(images = [], fallbackAlt = "") {
  return images
    .slice(0, MAX_PAST_EVENT_IMAGES_PER_LOCATION)
    .map((img) => ({
      imageUrl: img.imageUrl.trim(),
      altText: img.altText?.trim() || fallbackAlt || null,
    }));
}

function serializePastEvent(pastEvent) {
  return {
    id: String(pastEvent._id),
    title: pastEvent.title,
    location: pastEvent.location,
    images: (pastEvent.images || []).map((img) => ({
      imageUrl: img.imageUrl,
      altText: img.altText ?? null,
    })),
    displayOrder: Number(pastEvent.displayOrder ?? 0),
    isActive: Boolean(pastEvent.isActive),
    createdAt: pastEvent.createdAt,
    updatedAt: pastEvent.updatedAt,
  };
}

export async function listAdminPastEvents() {
  const items = await PastEvent.find()
    .sort({ displayOrder: 1, createdAt: -1 })
    .lean();
  return items.map(serializePastEvent);
}

export async function createAdminPastEvent(data, adminId) {
  const existingCount = await PastEvent.countDocuments();
  if (existingCount >= MAX_PAST_EVENT_LOCATIONS) {
    throw new BadRequestError(
      `Maximum ${MAX_PAST_EVENT_LOCATIONS} locations are allowed for past events.`
    );
  }

  if (
    !Array.isArray(data.images) ||
    data.images.length < 1 ||
    data.images.length > MAX_PAST_EVENT_IMAGES_PER_LOCATION
  ) {
    throw new BadRequestError(
      `Each past event location must have 1 to ${MAX_PAST_EVENT_IMAGES_PER_LOCATION} photos.`
    );
  }

  const normalizedImages = normalizePastEventImages(
    data.images,
    `${data.title} — ${data.location}`
  );

  const created = await PastEvent.create({
    title: data.title,
    location: data.location,
    images: normalizedImages,
    displayOrder: data.displayOrder ?? existingCount + 1,
    isActive: data.isActive ?? true,
  });

  await recordAuditLog({
    adminId,
    action: "PAST_EVENT_CREATED",
    entityType: "PastEvent",
    entityId: String(created._id),
    details: {
      title: created.title,
      location: created.location,
      imageCount: normalizedImages.length,
    },
  });

  return serializePastEvent(created);
}

export async function updateAdminPastEvent(id, data, adminId) {
  if (!isValidObjectId(String(id))) {
    throw new BadRequestError("Invalid past event ID");
  }

  const existing = await PastEvent.findById(id);
  if (!existing) {
    throw new NotFoundError("Past event not found");
  }

  const previousUrls = (existing.images || []).map((img) => img.imageUrl);

  if (data.title !== undefined) existing.title = data.title;
  if (data.location !== undefined) existing.location = data.location;
  if (data.displayOrder !== undefined) existing.displayOrder = data.displayOrder;
  if (data.isActive !== undefined) existing.isActive = data.isActive;

  if (data.images !== undefined) {
    if (
      !Array.isArray(data.images) ||
      data.images.length < 1 ||
      data.images.length > MAX_PAST_EVENT_IMAGES_PER_LOCATION
    ) {
      throw new BadRequestError(
        `Each past event location must have 1 to ${MAX_PAST_EVENT_IMAGES_PER_LOCATION} photos.`
      );
    }
    existing.images = normalizePastEventImages(
      data.images,
      `${existing.title} — ${existing.location}`
    );
  }

  await existing.save();

  if (data.images !== undefined) {
    const nextUrls = new Set(existing.images.map((img) => img.imageUrl));
    for (const oldUrl of previousUrls) {
      if (!nextUrls.has(oldUrl)) {
        await safeRemoveUploadedAsset(oldUrl);
      }
    }
  }

  await recordAuditLog({
    adminId,
    action: "PAST_EVENT_UPDATED",
    entityType: "PastEvent",
    entityId: String(id),
    details: {
      title: existing.title,
      location: existing.location,
      imageCount: existing.images.length,
    },
  });

  return serializePastEvent(existing);
}

export async function deleteAdminPastEvent(id, adminId) {
  if (!isValidObjectId(String(id))) {
    throw new BadRequestError("Invalid past event ID");
  }

  const existing = await PastEvent.findById(id);
  if (!existing) {
    throw new NotFoundError("Past event not found");
  }

  const imageUrls = (existing.images || []).map((img) => img.imageUrl);

  await PastEvent.deleteOne({ _id: id });

  for (const url of imageUrls) {
    await safeRemoveUploadedAsset(url);
  }

  await recordAuditLog({
    adminId,
    action: "PAST_EVENT_DELETED",
    entityType: "PastEvent",
    entityId: String(id),
    details: { title: existing.title, location: existing.location },
  });

  return { deletedId: String(id) };
}

export async function getPublicPastEvents() {
  const items = await PastEvent.find({ isActive: true })
    .sort({ displayOrder: 1, createdAt: -1 })
    .limit(MAX_PAST_EVENT_LOCATIONS)
    .lean();

  return items.map(serializePastEvent);
}
