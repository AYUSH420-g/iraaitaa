import { env } from "../config/env.js";
import { safeCompare } from "../utils/crypto.js";
import { ForbiddenError } from "../utils/errors.js";

const SAFE_METHODS = new Set(["GET", "HEAD", "OPTIONS"]);

/**
 * Validates Origin/Referer (when present) and session-bound X-CSRF-Token on mutating admin requests.
 */
export function requireCsrfProtection(req, res, next) {
  if (SAFE_METHODS.has(req.method)) {
    return next();
  }

  const origin = req.get("origin");
  if (origin && !env.corsOrigins.includes(origin)) {
    return next(new ForbiddenError("Invalid request origin"));
  }

  const session = req.adminSession;
  const headerToken = req.get("x-csrf-token");

  if (!session?.csrfToken || !headerToken) {
    return next(new ForbiddenError("Missing CSRF token"));
  }

  if (!safeCompare(headerToken, session.csrfToken)) {
    return next(new ForbiddenError("Invalid CSRF token"));
  }

  return next();
}
