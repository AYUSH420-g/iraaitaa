import { Event } from "../models/Event.model.js";
import { isValidObjectId } from "../models/helpers.js";
import { recordAuditLog } from "../utils/audit.js";
import { BadRequestError, NotFoundError } from "../utils/errors.js";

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
