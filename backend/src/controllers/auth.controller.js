import { env } from "../config/env.js";
import { loginSchema } from "../validators/auth.validator.js";
import {
  authenticateAdmin,
  revokeAdminSession,
} from "../services/auth.service.js";

function getSessionCookieOptions(expires) {
  return {
    httpOnly: true,
    secure: env.isProduction,
    sameSite: "lax",
    path: "/",
    ...(expires ? { expires } : {}),
  };
}

export async function login(req, res, next) {
  try {
    const parsed = loginSchema.parse(req.body);
    const result = await authenticateAdmin({
      email: parsed.email,
      password: parsed.password,
      ipAddress: req.ip,
      userAgent: req.get("user-agent"),
    });

    res.cookie(
      env.session.cookieName,
      result.rawSessionToken,
      getSessionCookieOptions(result.expiresAt)
    );

    return res.status(200).json({
      success: true,
      data: {
        admin: result.admin,
        csrfToken: result.csrfToken,
        expiresAt: result.expiresAt,
      },
    });
  } catch (err) {
    return next(err);
  }
}

export async function logout(req, res, next) {
  try {
    await revokeAdminSession({
      sessionId: req.adminSession.id,
      adminId: req.admin.id,
    });

    res.clearCookie(env.session.cookieName, getSessionCookieOptions());

    return res.status(200).json({
      success: true,
      message: "Logged out successfully",
    });
  } catch (err) {
    return next(err);
  }
}

export async function me(req, res) {
  return res.status(200).json({
    success: true,
    data: {
      admin: {
        id: req.admin.id,
        email: req.admin.email,
        twoFactorEnabled: req.admin.twoFactorEnabled,
      },
      csrfToken: req.adminSession.csrfToken,
      session: {
        expiresAt: req.adminSession.expiresAt,
        lastAuthenticatedAt: req.adminSession.lastAuthenticatedAt,
      },
    },
  });
}
