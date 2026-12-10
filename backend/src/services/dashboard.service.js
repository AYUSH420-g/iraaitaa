import { Admin } from "../models/Admin.model.js";
import { AdminSession } from "../models/AdminSession.model.js";
import { Category } from "../models/Category.model.js";
import { Subcategory } from "../models/Subcategory.model.js";
import { Product } from "../models/Product.model.js";
import { ProductImage } from "../models/ProductImage.model.js";
import { Event } from "../models/Event.model.js";
import {
  normalizeHeroImages,
  normalizeTagList,
  normalizeWelcomePopup,
  SiteSettings,
} from "../models/SiteSettings.model.js";
import { safeRemoveLocalUpload } from "./upload.service.js";
import { env } from "../config/env.js";
import { verifyPassword } from "../utils/password.js";
import { recordAuditLog } from "../utils/audit.js";
import { AppError } from "../utils/errors.js";

/**
 * Returns summary counts and current site status for the admin dashboard.
 */
export async function getDashboardSummary() {
  const now = new Date();
  const todayUtcMidnight = new Date(
    Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())
  );

  const [
    totalProducts,
    activeProducts,
    totalCategories,
    totalSubcategories,
    upcomingEvents,
    siteSettings,
  ] = await Promise.all([
    Product.countDocuments({ deletedAt: null }),
    Product.countDocuments({ deletedAt: null, isActive: true }),
    Category.countDocuments(),
    Subcategory.countDocuments(),
    Event.countDocuments({ isActive: true, eventDate: { $gte: todayUtcMidnight } }),
    SiteSettings.findOne({ key: "global" })
      .select("isSiteOnline maintenanceMessage updatedAt")
      .lean(),
  ]);

  return {
    counts: {
      totalProducts,
      activeProducts,
      totalCategories,
      totalSubcategories,
      upcomingEvents,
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
  const settings = await SiteSettings.findOne({ key: "global" }).populate({
    path: "updatedBy",
    select: "email",
  });

  if (!settings) {
    return {
      isSiteOnline: true,
      maintenanceMessage:
        "Our storefront is currently undergoing scheduled maintenance. Please check back shortly.",
      heroImages: normalizeHeroImages(),
      customProductTags: [],
      welcomePopup: normalizeWelcomePopup(),
      updatedBy: null,
      updatedByAdmin: null,
      updatedAt: null,
    };
  }

  return {
    id: String(settings._id),
    isSiteOnline: settings.isSiteOnline,
    maintenanceMessage: settings.maintenanceMessage,
    heroImages: normalizeHeroImages(settings.heroImages),
    customProductTags: normalizeTagList(settings.customProductTags),
    welcomePopup: normalizeWelcomePopup(settings.welcomePopup),
    updatedBy: settings.updatedBy ? String(settings.updatedBy._id) : null,
    updatedByAdmin: settings.updatedBy
      ? { id: String(settings.updatedBy._id), email: settings.updatedBy.email }
      : null,
    updatedAt: settings.updatedAt,
  };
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
    const dbAdmin = await Admin.findById(admin.id).select("passwordHash");
    const valid = await verifyPassword(dbAdmin?.passwordHash, currentPassword);
    if (!valid) {
      throw new AppError(
        401,
        "Current password verification failed.",
        "INVALID_PASSWORD"
      );
    }
    await AdminSession.findByIdAndUpdate(adminSession.id, {
      $set: { lastAuthenticatedAt: new Date() },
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

  const existing = await SiteSettings.findOne({ key: "global" });

  const nextMessage =
    maintenanceMessage !== undefined
      ? maintenanceMessage || defaultMessage
      : existing?.maintenanceMessage || defaultMessage;

  const updated = await SiteSettings.findOneAndUpdate(
    { key: "global" },
    {
      $set: {
        isSiteOnline,
        maintenanceMessage: nextMessage,
        updatedBy: admin.id,
      },
    },
    { new: true, upsert: true, setDefaultsOnInsert: true }
  ).populate({
    path: "updatedBy",
    select: "email",
  });

  await recordAuditLog({
    adminId: admin.id,
    action: isSiteOnline ? "WEBSITE_STATUS_ONLINE" : "WEBSITE_STATUS_OFFLINE",
    entityType: "SiteSettings",
    entityId: String(updated._id),
    details: { isSiteOnline, maintenanceMessage: nextMessage },
  });

  return {
    id: String(updated._id),
    isSiteOnline: updated.isSiteOnline,
    maintenanceMessage: updated.maintenanceMessage,
    heroImages: normalizeHeroImages(updated.heroImages),
    customProductTags: normalizeTagList(updated.customProductTags),
    updatedBy: updated.updatedBy ? String(updated.updatedBy._id) : null,
    updatedByAdmin: updated.updatedBy
      ? { id: String(updated.updatedBy._id), email: updated.updatedBy.email }
      : null,
    updatedAt: updated.updatedAt,
  };
}

/**
 * Updates the 3 homepage hero slider images in SiteSettings.
 */
export async function updateHeroImages({ heroImages }, { admin }) {
  const existing = await SiteSettings.findOne({ key: "global" }).lean();
  const previousUrls = normalizeHeroImages(existing?.heroImages).map(
    (img) => img.imageUrl
  );
  const nextHeroImages = normalizeHeroImages(heroImages);
  const nextUrls = new Set(nextHeroImages.map((img) => img.imageUrl));

  const updated = await SiteSettings.findOneAndUpdate(
    { key: "global" },
    {
      $set: {
        heroImages: nextHeroImages,
        updatedBy: admin.id,
      },
    },
    { new: true, upsert: true, setDefaultsOnInsert: true }
  ).populate({
    path: "updatedBy",
    select: "email",
  });

  // Clean up replaced local upload files not referenced by any hero slot or product
  const removedUrls = previousUrls.filter(
    (url) => url.startsWith("/uploads/") && !nextUrls.has(url)
  );
  for (const removedUrl of removedUrls) {
    const usedByProduct = await ProductImage.exists({ imageUrl: removedUrl });
    if (!usedByProduct) {
      await safeRemoveLocalUpload(removedUrl);
    }
  }

  await recordAuditLog({
    adminId: admin.id,
    action: "HERO_IMAGES_UPDATED",
    entityType: "SiteSettings",
    entityId: String(updated._id),
    details: { heroImages: nextHeroImages },
  });

  return {
    id: String(updated._id),
    isSiteOnline: updated.isSiteOnline,
    maintenanceMessage: updated.maintenanceMessage,
    heroImages: normalizeHeroImages(updated.heroImages),
    customProductTags: normalizeTagList(updated.customProductTags),
    updatedBy: updated.updatedBy ? String(updated.updatedBy._id) : null,
    updatedByAdmin: updated.updatedBy
      ? { id: String(updated.updatedBy._id), email: updated.updatedBy.email }
      : null,
    updatedAt: updated.updatedAt,
  };
}

/**
 * Adds a custom product card tag to SiteSettings.customProductTags.
 */
export async function addCustomProductTag({ tag }, { admin }) {
  const existing = await SiteSettings.findOne({ key: "global" }).lean();
  const currentTags = normalizeTagList(existing?.customProductTags);
  const nextTags = normalizeTagList([...currentTags, tag]);

  const updated = await SiteSettings.findOneAndUpdate(
    { key: "global" },
    {
      $set: {
        customProductTags: nextTags,
        updatedBy: admin.id,
      },
    },
    { new: true, upsert: true, setDefaultsOnInsert: true }
  );

  await recordAuditLog({
    adminId: admin.id,
    action: "CUSTOM_TAG_ADDED",
    entityType: "SiteSettings",
    entityId: String(updated._id),
    details: { tag },
  });

  return {
    customProductTags: normalizeTagList(updated.customProductTags),
  };
}

/**
 * Deletes a custom product card tag from SiteSettings and removes it from all products.
 */
export async function deleteCustomProductTag({ tag }, { admin }) {
  const targetLower = tag.trim().toLowerCase();
  const existing = await SiteSettings.findOne({ key: "global" }).lean();
  const currentTags = normalizeTagList(existing?.customProductTags);
  const nextTags = currentTags.filter(
    (item) => item.toLowerCase() !== targetLower
  );

  const updated = await SiteSettings.findOneAndUpdate(
    { key: "global" },
    {
      $set: {
        customProductTags: nextTags,
        updatedBy: admin.id,
      },
    },
    { new: true, upsert: true, setDefaultsOnInsert: true }
  );

  // Pull matching tag strings (case-insensitively) from all products
  const productsWithTags = await Product.find({
    customTags: { $exists: true, $ne: [] },
  })
    .select("_id customTags")
    .lean();

  const bulkOps = [];
  for (const prod of productsWithTags) {
    const filtered = (prod.customTags || []).filter(
      (t) => String(t).trim().toLowerCase() !== targetLower
    );
    if (filtered.length !== (prod.customTags || []).length) {
      bulkOps.push({
        updateOne: {
          filter: { _id: prod._id },
          update: { $set: { customTags: filtered } },
        },
      });
    }
  }
  if (bulkOps.length) {
    await Product.bulkWrite(bulkOps);
  }

  await recordAuditLog({
    adminId: admin.id,
    action: "CUSTOM_TAG_DELETED",
    entityType: "SiteSettings",
    entityId: String(updated._id),
    details: { tag },
  });

  return {
    customProductTags: normalizeTagList(updated.customProductTags),
  };
}

/**
 * Updates the storefront welcome popup image URL and enabled state.
 */
export async function updateWelcomePopup({ isEnabled, imageUrl }, { admin }) {
  const existing = await SiteSettings.findOne({ key: "global" }).lean();
  const previousUrl = existing?.welcomePopup?.imageUrl || "";
  const nextPopup = normalizeWelcomePopup({
    isEnabled,
    imageUrl,
    updatedAt: new Date().toISOString(),
  });

  const updated = await SiteSettings.findOneAndUpdate(
    { key: "global" },
    {
      $set: {
        welcomePopup: nextPopup,
        updatedBy: admin.id,
      },
    },
    { new: true, upsert: true, setDefaultsOnInsert: true }
  );

  if (
    previousUrl &&
    previousUrl.startsWith("/uploads/") &&
    previousUrl !== nextPopup.imageUrl
  ) {
    const heroUses = normalizeHeroImages(existing?.heroImages).some(
      (img) => img.imageUrl === previousUrl
    );
    const usedByProduct = await ProductImage.exists({ imageUrl: previousUrl });
    if (!heroUses && !usedByProduct) {
      await safeRemoveLocalUpload(previousUrl);
    }
  }

  await recordAuditLog({
    adminId: admin.id,
    action: "WELCOME_POPUP_UPDATED",
    entityType: "SiteSettings",
    entityId: String(updated._id),
    details: nextPopup,
  });

  return {
    welcomePopup: normalizeWelcomePopup(updated.welcomePopup),
  };
}
