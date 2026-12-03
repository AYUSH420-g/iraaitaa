import { AdminSession } from "../models/AdminSession.model.js";
import { env } from "../config/env.js";
import { hashSessionToken } from "../utils/crypto.js";
import { ForbiddenError, UnauthorizedError } from "../utils/errors.js";

/**
 * Verifies the HttpOnly admin session cookie against the MongoDB AdminSession collection.
 */
export async function requireAdminAuth(req, res, next) {
  try {
    const rawToken = req.cookies?.[env.session.cookieName];
    if (!rawToken || typeof rawToken !== "string") {
      throw new UnauthorizedError("Admin authentication required");
    }

    const tokenHash = hashSessionToken(rawToken);
    const session = await AdminSession.findOne({ tokenHash }).populate({
      path: "adminId",
      select: "email isActive twoFactorEnabled",
    });

    if (!session || session.revokedAt) {
      throw new UnauthorizedError("Session is invalid or has been revoked");
    }

    if (session.expiresAt <= new Date()) {
      throw new UnauthorizedError("Session has expired. Please log in again.");
    }

    const adminDoc = session.adminId;
    if (!adminDoc || !adminDoc.isActive) {
      throw new ForbiddenError("Admin account is inactive");
    }

    req.admin = {
      id: String(adminDoc._id),
      email: adminDoc.email,
      isActive: adminDoc.isActive,
      twoFactorEnabled: adminDoc.twoFactorEnabled,
    };
    req.adminSession = {
      id: String(session._id),
      csrfToken: session.csrfToken,
      lastAuthenticatedAt: session.lastAuthenticatedAt,
      expiresAt: session.expiresAt,
    };

    next();
  } catch (err) {
    next(err);
  }
}

/**
 * Ensures the admin authenticated within the recent-auth window for sensitive operations.
 */
export function requireRecentAuth(req, res, next) {
  const session = req.adminSession;
  if (!session) {
    return next(new UnauthorizedError("Admin authentication required"));
  }

  const windowMs = env.session.recentAuthMinutes * 60 * 1000;
  const elapsedMs = Date.now() - new Date(session.lastAuthenticatedAt).getTime();

  if (elapsedMs > windowMs) {
    return next(
      new ForbiddenError(
        "Recent authentication required for this action. Please re-authenticate."
      )
    );
  }

  return next();
}
