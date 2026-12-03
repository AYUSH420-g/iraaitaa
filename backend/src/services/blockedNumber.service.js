import { BlockedNumber } from "../models/BlockedNumber.model.js";
import { recordAuditLog } from "../utils/audit.js";
import { ConflictError, NotFoundError } from "../utils/errors.js";

export function normalizePhoneDigits(input) {
  const digits = String(input || "").replace(/\D/g, "");
  const last10 = digits.length >= 10 ? digits.slice(-10) : null;
  return { digits, last10 };
}

export async function listBlockedNumbers() {
  const rows = await BlockedNumber.find()
    .populate("blockedByAdminId", "email")
    .sort({ createdAt: -1 });

  return rows.map((row) => {
    const obj = row.toJSON();
    return {
      ...obj,
      blockedByAdmin: row.blockedByAdminId
        ? { id: String(row.blockedByAdminId._id), email: row.blockedByAdminId.email }
        : null,
    };
  });
}

export async function addBlockedNumber({ phone, reason = "", adminId }) {
  const { digits, last10 } = normalizePhoneDigits(phone);

  const existingQuery = last10
    ? { $or: [{ phone: digits }, { last10 }] }
    : { phone: digits };
  const existing = await BlockedNumber.findOne(existingQuery);
  if (existing) {
    throw new ConflictError("This phone number is already in the block list");
  }

  const created = await BlockedNumber.create({
    phone: digits,
    last10,
    rawPhone: String(phone).trim(),
    reason: String(reason || "").trim(),
    blockedByAdminId: adminId,
  });

  await recordAuditLog({
    adminId,
    action: "BLOCKED_NUMBER_ADDED",
    entityType: "BlockedNumber",
    entityId: created._id,
    details: { phone: digits, reason: created.reason },
  });

  return created.toJSON();
}

export async function removeBlockedNumber({ id, adminId }) {
  const existing = await BlockedNumber.findById(id);
  if (!existing) {
    throw new NotFoundError("Blocked number not found");
  }

  await BlockedNumber.findByIdAndDelete(id);

  await recordAuditLog({
    adminId,
    action: "BLOCKED_NUMBER_REMOVED",
    entityType: "BlockedNumber",
    entityId: id,
    details: { phone: existing.phone },
  });
}

export async function checkPhoneNumberBlocked(phone) {
  const { digits, last10 } = normalizePhoneDigits(phone);
  if (!digits) {
    return { blocked: false };
  }

  const query = last10
    ? { $or: [{ phone: digits }, { last10 }] }
    : { phone: digits };
  const match = await BlockedNumber.findOne(query).select("_id");

  if (!match) {
    return { blocked: false };
  }

  return {
    blocked: true,
    message:
      "This phone number is blocked from sending messages or enquiries.",
  };
}
