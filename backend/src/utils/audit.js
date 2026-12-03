import { AuditLog } from "../models/AuditLog.model.js";
import { isValidObjectId } from "../models/helpers.js";

/**
 * Persists an administrative audit log entry without throwing on non-critical logging failures.
 */
export async function recordAuditLog({
  adminId = null,
  action,
  entityType,
  entityId,
  details = null,
}) {
  try {
    await AuditLog.create({
      adminId: adminId && isValidObjectId(String(adminId)) ? adminId : null,
      action,
      entityType,
      entityId: String(entityId),
      details: details ?? null,
    });
  } catch (err) {
    console.error("Failed to write audit log:", err);
  }
}
