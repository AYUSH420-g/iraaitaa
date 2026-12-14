import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { connectDatabase, disconnectDatabase } from "../config/database.js";
import { env } from "../config/env.js";
import {
  isCloudinaryConfigured,
  uploadBufferToCloudinary,
} from "../config/cloudinary.js";
import { Category } from "../models/Category.model.js";
import { Subcategory } from "../models/Subcategory.model.js";
import { ProductImage } from "../models/ProductImage.model.js";
import { SiteSettings } from "../models/SiteSettings.model.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const frontendPublicDir = path.resolve(__dirname, "../../../frontend/public");

function isAlreadyCloudinary(url) {
  return (
    typeof url === "string" &&
    /^https:\/\/res\.cloudinary\.com\//i.test(url.trim())
  );
}

async function resolveLocalFile(imageUrl) {
  if (!imageUrl || typeof imageUrl !== "string") return null;
  const clean = imageUrl.trim();

  if (clean.startsWith("/images/")) {
    const candidate = path.resolve(frontendPublicDir, clean.slice(1));
    if (!candidate.startsWith(frontendPublicDir + path.sep)) return null;
    try {
      const buffer = await fs.readFile(candidate);
      return { buffer, originalName: path.basename(candidate) };
    } catch {
      return null;
    }
  }

  if (clean.startsWith("/uploads/")) {
    const candidate = path.resolve(env.uploadsDir, path.basename(clean));
    if (!candidate.startsWith(env.uploadsDir + path.sep)) return null;
    try {
      const buffer = await fs.readFile(candidate);
      return { buffer, originalName: path.basename(candidate) };
    } catch {
      return null;
    }
  }

  return null;
}

const uploadCache = new Map();

async function migrateImageUrl(imageUrl, subfolder) {
  if (!imageUrl || typeof imageUrl !== "string") {
    return { status: "empty", url: imageUrl };
  }

  const trimmed = imageUrl.trim();
  if (!trimmed) return { status: "empty", url: imageUrl };

  if (isAlreadyCloudinary(trimmed)) {
    return { status: "already_cloudinary", url: trimmed };
  }

  const cacheKey = `${subfolder}::${trimmed}`;
  if (uploadCache.has(cacheKey)) {
    return { status: "migrated", url: uploadCache.get(cacheKey) };
  }

  const localFile = await resolveLocalFile(trimmed);
  if (!localFile) {
    return { status: "missing_local", url: trimmed };
  }

  const folder = `${env.cloudinary.folder}/${subfolder}`;
  const publicId = localFile.originalName
    .replace(/\.[^/.]+$/, "")
    .toLowerCase()
    .replace(/[^a-z0-9-_]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 80);

  const uploaded = await uploadBufferToCloudinary(localFile.buffer, {
    originalName: localFile.originalName,
    folder,
    publicId,
  });

  uploadCache.set(cacheKey, uploaded.imageUrl);
  return { status: "migrated", url: uploaded.imageUrl };
}

async function runMigration() {
  if (!isCloudinaryConfigured()) {
    throw new Error(
      "Cloudinary credentials (CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET) are required."
    );
  }

  await connectDatabase();

  const stats = {
    productImages: { migrated: 0, skipped: 0, missing: [] },
    categories: { migrated: 0, skipped: 0, missing: [] },
    subcategories: { migrated: 0, skipped: 0, missing: [] },
    heroImages: { migrated: 0, skipped: 0, missing: [] },
    welcomePopup: { migrated: 0, skipped: 0, missing: [] },
  };

  try {
    const productImages = await ProductImage.find({});
    for (const doc of productImages) {
      const res = await migrateImageUrl(doc.imageUrl, "products");
      if (res.status === "migrated") {
        doc.imageUrl = res.url;
        await doc.save();
        stats.productImages.migrated += 1;
      } else if (res.status === "missing_local") {
        stats.productImages.missing.push(doc.imageUrl);
      } else {
        stats.productImages.skipped += 1;
      }
    }

    const categories = await Category.find({});
    for (const cat of categories) {
      if (!cat.image) continue;
      const res = await migrateImageUrl(cat.image, "categories");
      if (res.status === "migrated") {
        cat.image = res.url;
        await cat.save();
        stats.categories.migrated += 1;
      } else if (res.status === "missing_local") {
        stats.categories.missing.push(cat.image);
      } else {
        stats.categories.skipped += 1;
      }
    }

    const subcategories = await Subcategory.find({});
    for (const sub of subcategories) {
      if (!sub.image) continue;
      const res = await migrateImageUrl(sub.image, "subcategories");
      if (res.status === "migrated") {
        sub.image = res.url;
        await sub.save();
        stats.subcategories.migrated += 1;
      } else if (res.status === "missing_local") {
        stats.subcategories.missing.push(sub.image);
      } else {
        stats.subcategories.skipped += 1;
      }
    }

    const settings = await SiteSettings.findOne({ key: "global" });
    if (settings) {
      let settingsChanged = false;

      if (Array.isArray(settings.heroImages)) {
        for (const slide of settings.heroImages) {
          if (!slide?.imageUrl) continue;
          const res = await migrateImageUrl(slide.imageUrl, "banners");
          if (res.status === "migrated") {
            slide.imageUrl = res.url;
            settingsChanged = true;
            stats.heroImages.migrated += 1;
          } else if (res.status === "missing_local") {
            stats.heroImages.missing.push(slide.imageUrl);
          } else {
            stats.heroImages.skipped += 1;
          }
        }
      }

      if (settings.welcomePopup?.imageUrl) {
        const res = await migrateImageUrl(
          settings.welcomePopup.imageUrl,
          "popup"
        );
        if (res.status === "migrated") {
          settings.welcomePopup.imageUrl = res.url;
          settingsChanged = true;
          stats.welcomePopup.migrated += 1;
        } else if (res.status === "missing_local") {
          stats.welcomePopup.missing.push(settings.welcomePopup.imageUrl);
        } else {
          stats.welcomePopup.skipped += 1;
        }
      }

      if (settingsChanged) {
        await settings.save();
      }
    }

    console.log(
      "Cloudinary migration completed:",
      JSON.stringify(stats, null, 2)
    );
  } finally {
    await disconnectDatabase();
  }
}

runMigration().catch((err) => {
  console.error("Cloudinary migration failed:", err);
  process.exit(1);
});
