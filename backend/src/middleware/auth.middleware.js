import { prisma } from "../config/database.js";
import { env } from "../config/env.js";
import { hashSessionToken } from "../utils/crypto.js";
import { ForbiddenError, UnauthorizedError } from "../utils/errors.js";

/**
 * Verifies the HttpOnly admin session cookie against the MySQL AdminSession table.
 */
export async function requireAdminAuth(req, res, next) {
  try {
    const rawToken = req.cookies?.[env.session.cookieName];
    if (!rawToken || typeof rawToken !== "string") {
      throw new UnauthorizedError("Admin authentication required");
    }

    const tokenHash = hashSessionToken(rawToken);
    const session = await prisma.adminSession.findUnique({
      where: { tokenHash },
      include: {
        admin: {
          select: {
            id: true,
            email: true,
            isActive: true,
            twoFactorEnabled: true,
          },
        },
      },
    });

    if (!session || session.revokedAt) {
      throw new UnauthorizedError("Session is invalid or has been revoked");
    }

    if (session.expiresAt <= new Date()) {
      throw new UnauthorizedError("Session has expired. Please log in again.");
    }

    if (!session.admin || !session.admin.isActive) {
      throw new ForbiddenError("Admin account is inactive");
    }

    req.admin = session.admin;
    req.adminSession = session;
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
