import { env } from "../config/env.js";
import {
  disableTotpSchema,
  loginSchema,
  verifyTotpSchema,
} from "../validators/auth.validator.js";
import {
  authenticateAdmin,
  disableAdminTwoFactor,
  enableAdminTwoFactor,
  revokeAdminSession,
  setupAdminTwoFactor,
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
      totpCode: parsed.totpCode,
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

export async function setupTwoFactor(req, res, next) {
  try {
    const data = await setupAdminTwoFactor({ adminId: req.admin.id });
    return res.status(200).json({ success: true, data });
  } catch (err) {
    return next(err);
  }
}

export async function enableTwoFactor(req, res, next) {
  try {
    const parsed = verifyTotpSchema.parse(req.body);
    const data = await enableAdminTwoFactor({
      adminId: req.admin.id,
      code: parsed.code,
    });
    return res.status(200).json({ success: true, data });
  } catch (err) {
    return next(err);
  }
}

export async function disableTwoFactor(req, res, next) {
  try {
    const parsed = disableTotpSchema.parse(req.body);
    const data = await disableAdminTwoFactor({
      adminId: req.admin.id,
      currentPassword: parsed.currentPassword,
      code: parsed.code,
    });
    return res.status(200).json({ success: true, data });
  } catch (err) {
    return next(err);
  }
}
