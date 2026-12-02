import { prisma } from "../config/database.js";
import { env } from "../config/env.js";
import { verifyPassword } from "../utils/password.js";
import { recordAuditLog } from "../utils/audit.js";
import { AppError } from "../utils/errors.js";

/**
 * Returns summary counts and current site status for the admin dashboard.
 */
export async function getDashboardSummary() {
  const [
    totalProducts,
    activeProducts,
    totalCategories,
    totalSubcategories,
    siteSettings,
  ] = await Promise.all([
    prisma.product.count({
      where: { deletedAt: null },
    }),
    prisma.product.count({
      where: { deletedAt: null, isActive: true },
    }),
    prisma.category.count(),
    prisma.subcategory.count(),
    prisma.siteSettings.findUnique({
      where: { id: 1 },
      select: {
        isSiteOnline: true,
        maintenanceMessage: true,
        updatedAt: true,
      },
    }),
  ]);

  return {
    counts: {
      totalProducts,
      activeProducts,
      totalCategories,
      totalSubcategories,
    },
    siteStatus: {
      isSiteOnline: siteSettings ? siteSettings.isSiteOnline : true,
      maintenanceMessage: siteSettings?.maintenanceMessage || "",
      updatedAt: siteSettings?.updatedAt || null,
    },
  };
}

/**
 * Returns persisted website status settings for the admin panel.
 */
export async function getAdminSiteSettings() {
  const settings = await prisma.siteSettings.findUnique({
    where: { id: 1 },
    include: {
      updatedByAdmin: {
        select: { id: true, email: true },
      },
    },
  });

  if (!settings) {
    return {
      id: 1,
      isSiteOnline: true,
      maintenanceMessage:
        "Our storefront is currently undergoing scheduled maintenance. Please check back shortly.",
      updatedBy: null,
      updatedByAdmin: null,
      updatedAt: null,
    };
  }

  return settings;
}

/**
 * Updates persistent SiteSettings.isSiteOnline after verifying recent auth or current password.
 */
export async function updateSiteStatus(
  { isSiteOnline, maintenanceMessage, currentPassword },
  { admin, adminSession }
) {
  const windowMs = env.session.recentAuthMinutes * 60 * 1000;
  const elapsedMs =
    Date.now() - new Date(adminSession.lastAuthenticatedAt).getTime();

  if (currentPassword) {
    const dbAdmin = await prisma.admin.findUnique({
      where: { id: admin.id },
      select: { passwordHash: true },
    });
    const valid = await verifyPassword(dbAdmin?.passwordHash, currentPassword);
    if (!valid) {
      throw new AppError(
        401,
        "Current password verification failed.",
        "INVALID_PASSWORD"
      );
    }
    await prisma.adminSession.update({
      where: { id: adminSession.id },
      data: { lastAuthenticatedAt: new Date() },
    });
  } else if (elapsedMs > windowMs) {
    throw new AppError(
      403,
      "Recent authentication required. Please enter your password to confirm.",
      "RECENT_AUTH_REQUIRED"
    );
  }

  const defaultMessage =
    "Our storefront is currently undergoing scheduled maintenance. Please check back shortly.";

  const existing = await prisma.siteSettings.findUnique({
    where: { id: 1 },
  });

  const nextMessage =
    maintenanceMessage !== undefined
      ? maintenanceMessage || defaultMessage
      : existing?.maintenanceMessage || defaultMessage;

  const updated = await prisma.siteSettings.upsert({
    where: { id: 1 },
    update: {
      isSiteOnline,
      maintenanceMessage: nextMessage,
      updatedBy: admin.id,
    },
    create: {
      id: 1,
      isSiteOnline,
      maintenanceMessage: nextMessage,
      updatedBy: admin.id,
    },
    include: {
      updatedByAdmin: {
        select: { id: true, email: true },
      },
    },
  });

  await recordAuditLog({
    adminId: admin.id,
    action: isSiteOnline ? "WEBSITE_STATUS_ONLINE" : "WEBSITE_STATUS_OFFLINE",
    entityType: "SiteSettings",
    entityId: 1,
    details: { isSiteOnline, maintenanceMessage: nextMessage },
  });

  return updated;
}
