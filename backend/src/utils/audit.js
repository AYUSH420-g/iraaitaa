import { prisma } from "../config/database.js";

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
    await prisma.auditLog.create({
      data: {
        adminId,
        action,
        entityType,
        entityId: String(entityId),
        details: details ?? undefined,
      },
    });
  } catch (err) {
    console.error("Failed to write audit log:", err);
  }
}
