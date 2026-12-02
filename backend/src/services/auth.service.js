import { prisma } from "../config/database.js";
import { env } from "../config/env.js";
import { generateRandomToken, hashSessionToken } from "../utils/crypto.js";
import { verifyPassword } from "../utils/password.js";
import { recordAuditLog } from "../utils/audit.js";
import { ForbiddenError, UnauthorizedError } from "../utils/errors.js";

/**
 * Authenticates an admin by email/password and creates a server-side session in MySQL.
 */
export async function authenticateAdmin({
  email,
  password,
  ipAddress = null,
  userAgent = null,
}) {
  const admin = await prisma.admin.findUnique({
    where: { email },
  });

  if (!admin) {
    await recordAuditLog({
      action: "ADMIN_LOGIN_FAILED",
      entityType: "Admin",
      entityId: email,
      details: { reason: "unknown_email", ipAddress },
    });
    throw new UnauthorizedError("Invalid email or password");
  }

  const valid = await verifyPassword(admin.passwordHash, password);
  if (!valid) {
    await recordAuditLog({
      adminId: admin.id,
      action: "ADMIN_LOGIN_FAILED",
      entityType: "Admin",
      entityId: admin.id,
      details: { reason: "invalid_password", ipAddress },
    });
    throw new UnauthorizedError("Invalid email or password");
  }

  if (!admin.isActive) {
    await recordAuditLog({
      adminId: admin.id,
      action: "ADMIN_LOGIN_BLOCKED",
      entityType: "Admin",
      entityId: admin.id,
      details: { reason: "inactive_account", ipAddress },
    });
    throw new ForbiddenError("Admin account is inactive");
  }

  const rawSessionToken = generateRandomToken(32);
  const tokenHash = hashSessionToken(rawSessionToken);
  const csrfToken = generateRandomToken(24);
  const now = new Date();
  const expiresAt = new Date(
    now.getTime() + env.session.ttlHours * 60 * 60 * 1000
  );

  const session = await prisma.adminSession.create({
    data: {
      adminId: admin.id,
      tokenHash,
      csrfToken,
      lastAuthenticatedAt: now,
      expiresAt,
      ipAddress: ipAddress ? String(ipAddress).slice(0, 64) : null,
      userAgent: userAgent ? String(userAgent).slice(0, 512) : null,
    },
  });

  await recordAuditLog({
    adminId: admin.id,
    action: "ADMIN_LOGIN",
    entityType: "AdminSession",
    entityId: session.id,
    details: { ipAddress },
  });

  return {
    rawSessionToken,
    csrfToken,
    expiresAt: session.expiresAt,
    lastAuthenticatedAt: session.lastAuthenticatedAt,
    admin: {
      id: admin.id,
      email: admin.email,
      twoFactorEnabled: admin.twoFactorEnabled,
    },
  };
}

/**
 * Revokes an active server-side admin session.
 */
export async function revokeAdminSession({ sessionId, adminId }) {
  await prisma.adminSession.update({
    where: { id: sessionId },
    data: { revokedAt: new Date() },
  });

  await recordAuditLog({
    adminId,
    action: "ADMIN_LOGOUT",
    entityType: "AdminSession",
    entityId: sessionId,
  });
}
