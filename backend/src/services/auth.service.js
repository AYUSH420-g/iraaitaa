import { generateSecret, generateURI, verifySync } from "otplib";
import QRCode from "qrcode";
import { Admin } from "../models/Admin.model.js";
import { AdminSession } from "../models/AdminSession.model.js";
import { env } from "../config/env.js";
import { generateRandomToken, hashSessionToken } from "../utils/crypto.js";
import { verifyPassword } from "../utils/password.js";
import { recordAuditLog } from "../utils/audit.js";
import {
  AppError,
  BadRequestError,
  ForbiddenError,
  UnauthorizedError,
} from "../utils/errors.js";

/**
 * Authenticates an admin by email/password (and TOTP if enabled) and creates a server-side session in MongoDB.
 */
export async function authenticateAdmin({
  email,
  password,
  totpCode = "",
  ipAddress = null,
  userAgent = null,
}) {
  const admin = await Admin.findOne({ email: email.toLowerCase().trim() });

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
      adminId: admin._id,
      action: "ADMIN_LOGIN_FAILED",
      entityType: "Admin",
      entityId: admin._id,
      details: { reason: "invalid_password", ipAddress },
    });
    throw new UnauthorizedError("Invalid email or password");
  }

  if (!admin.isActive) {
    await recordAuditLog({
      adminId: admin._id,
      action: "ADMIN_LOGIN_BLOCKED",
      entityType: "Admin",
      entityId: admin._id,
      details: { reason: "inactive_account", ipAddress },
    });
    throw new ForbiddenError("Admin account is inactive");
  }

  const activeSecret =
    process.env.ADMIN_TOTP_SECRET ||
    (admin.twoFactorEnabled ? admin.totpSecret : null);

  if (activeSecret) {
    const cleanCode = String(totpCode || "").trim();
    if (!cleanCode) {
      throw new AppError(
        403,
        "Enter your 6-digit Google Authenticator code.",
        "TOTP_REQUIRED"
      );
    }

    const verification = verifySync({
      token: cleanCode,
      secret: activeSecret,
      epochTolerance: 30,
    });

    if (!verification?.valid) {
      await recordAuditLog({
        adminId: admin._id,
        action: "ADMIN_LOGIN_FAILED",
        entityType: "Admin",
        entityId: admin._id,
        details: { reason: "invalid_totp", ipAddress },
      });
      throw new UnauthorizedError("Invalid Google Authenticator code");
    }
  }

  const rawSessionToken = generateRandomToken(32);
  const tokenHash = hashSessionToken(rawSessionToken);
  const csrfToken = generateRandomToken(24);
  const now = new Date();
  const expiresAt = new Date(
    now.getTime() + env.session.ttlHours * 60 * 60 * 1000
  );

  const session = await AdminSession.create({
    adminId: admin._id,
    tokenHash,
    csrfToken,
    lastAuthenticatedAt: now,
    expiresAt,
    ipAddress: ipAddress ? String(ipAddress).slice(0, 64) : null,
    userAgent: userAgent ? String(userAgent).slice(0, 512) : null,
  });

  await recordAuditLog({
    adminId: admin._id,
    action: "ADMIN_LOGIN",
    entityType: "AdminSession",
    entityId: session._id,
    details: { ipAddress },
  });

  return {
    rawSessionToken,
    csrfToken,
    expiresAt: session.expiresAt,
    lastAuthenticatedAt: session.lastAuthenticatedAt,
    admin: {
      id: String(admin._id),
      email: admin.email,
      twoFactorEnabled: admin.twoFactorEnabled,
    },
  };
}

/**
 * Revokes an active server-side admin session.
 */
export async function revokeAdminSession({ sessionId, adminId }) {
  await AdminSession.findByIdAndUpdate(sessionId, {
    $set: { revokedAt: new Date() },
  });

  await recordAuditLog({
    adminId,
    action: "ADMIN_LOGOUT",
    entityType: "AdminSession",
    entityId: sessionId,
  });
}

/**
 * Generates a pending TOTP secret & QR code for Google Authenticator setup.
 */
export async function setupAdminTwoFactor({ adminId }) {
  const admin = await Admin.findById(adminId);
  if (!admin) {
    throw new UnauthorizedError("Admin account not found");
  }

  const secret = generateSecret();
  admin.totpPendingSecret = secret;
  await admin.save();

  const otpauthUrl = generateURI({
    issuer: "Iraaitaa Admin",
    label: admin.email,
    secret,
  });
  const qrCodeDataUrl = await QRCode.toDataURL(otpauthUrl, {
    width: 220,
    margin: 1,
  });

  return {
    qrCodeDataUrl,
    manualSecret: secret,
    otpauthUrl,
  };
}

/**
 * Verifies the 6-digit Google Authenticator code and enables 2FA for the admin.
 */
export async function enableAdminTwoFactor({ adminId, code }) {
  const admin = await Admin.findById(adminId);
  if (!admin || !admin.totpPendingSecret) {
    throw new BadRequestError(
      "No pending 2FA setup found. Click Setup Google Authenticator first."
    );
  }

  const verification = verifySync({
    token: String(code).trim(),
    secret: admin.totpPendingSecret,
    epochTolerance: 30,
  });

  if (!verification?.valid) {
    throw new UnauthorizedError("Invalid 6-digit Google Authenticator code");
  }

  admin.totpSecret = admin.totpPendingSecret;
  admin.totpPendingSecret = null;
  admin.twoFactorEnabled = true;
  await admin.save();

  await recordAuditLog({
    adminId: admin._id,
    action: "ADMIN_2FA_ENABLED",
    entityType: "Admin",
    entityId: admin._id,
  });

  return { twoFactorEnabled: true };
}

/**
 * Disables Google Authenticator 2FA after verifying current password and 6-digit code.
 */
export async function disableAdminTwoFactor({
  adminId,
  currentPassword,
  code,
}) {
  const admin = await Admin.findById(adminId);
  if (!admin) {
    throw new UnauthorizedError("Admin account not found");
  }

  const validPassword = await verifyPassword(admin.passwordHash, currentPassword);
  if (!validPassword) {
    throw new UnauthorizedError("Current password is incorrect");
  }

  const activeSecret = process.env.ADMIN_TOTP_SECRET || admin.totpSecret;
  if (activeSecret) {
    const verification = verifySync({
      token: String(code).trim(),
      secret: activeSecret,
      epochTolerance: 30,
    });
    if (!verification?.valid) {
      throw new UnauthorizedError("Invalid 6-digit Google Authenticator code");
    }
  }

  admin.totpSecret = null;
  admin.totpPendingSecret = null;
  admin.twoFactorEnabled = false;
  await admin.save();

  await recordAuditLog({
    adminId: admin._id,
    action: "ADMIN_2FA_DISABLED",
    entityType: "Admin",
    entityId: admin._id,
  });

  return { twoFactorEnabled: false };
}
