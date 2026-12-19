import {
  createEventSchema,
  createPastEventSchema,
  updateEventSchema,
  updatePastEventSchema,
} from "../validators/event.validator.js";
import {
  createAdminEvent,
  createAdminPastEvent,
  deleteAdminEvent,
  deleteAdminPastEvent,
  listAdminEvents,
  listAdminPastEvents,
  updateAdminEvent,
  updateAdminPastEvent,
} from "../services/event.service.js";

export async function listEvents(_req, res, next) {
  try {
    const items = await listAdminEvents();
    return res.status(200).json({ success: true, data: items });
  } catch (err) {
    return next(err);
  }
}

export async function createEvent(req, res, next) {
  try {
    const parsed = createEventSchema.parse(req.body);
    const created = await createAdminEvent(parsed, req.admin.id);
    return res.status(201).json({ success: true, data: created });
  } catch (err) {
    return next(err);
  }
}

export async function updateEvent(req, res, next) {
  try {
    const parsed = updateEventSchema.parse(req.body);
    const updated = await updateAdminEvent(req.params.id, parsed, req.admin.id);
    return res.status(200).json({ success: true, data: updated });
  } catch (err) {
    return next(err);
  }
}

export async function deleteEvent(req, res, next) {
  try {
    const result = await deleteAdminEvent(req.params.id, req.admin.id);
    return res.status(200).json({ success: true, data: result });
  } catch (err) {
    return next(err);
  }
}

export async function listPastEvents(_req, res, next) {
  try {
    const items = await listAdminPastEvents();
    return res.status(200).json({ success: true, data: items });
  } catch (err) {
    return next(err);
  }
}

export async function createPastEvent(req, res, next) {
  try {
    const parsed = createPastEventSchema.parse(req.body);
    const created = await createAdminPastEvent(parsed, req.admin.id);
    return res.status(201).json({ success: true, data: created });
  } catch (err) {
    return next(err);
  }
}

export async function updatePastEvent(req, res, next) {
  try {
    const parsed = updatePastEventSchema.parse(req.body);
    const updated = await updateAdminPastEvent(
      req.params.id,
      parsed,
      req.admin.id
    );
    return res.status(200).json({ success: true, data: updated });
  } catch (err) {
    return next(err);
  }
}

export async function deletePastEvent(req, res, next) {
  try {
    const result = await deleteAdminPastEvent(req.params.id, req.admin.id);
    return res.status(200).json({ success: true, data: result });
  } catch (err) {
    return next(err);
  }
}
