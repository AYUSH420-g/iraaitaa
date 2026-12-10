import mongoose from "mongoose";
import { baseSchemaOptions } from "./helpers.js";

export const DEFAULT_HERO_IMAGES = [
  {
    imageUrl: "/images/hero-main.jpg",
    altText:
      "Handcrafted 18K gold diamond layered necklaces and solitaire ring worn against cream silk",
  },
  {
    imageUrl: "/images/editorial-flatlay.jpg",
    altText:
      "Curated everyday anti-tarnish gold and sterling silver jewellery flatlay",
  },
  {
    imageUrl: "/images/occasion-bridal.jpg",
    altText:
      "Timeless fine jewellery silhouettes crafted for celebrations and everyday wear",
  },
];

export function normalizeHeroImages(heroImages) {
  const list = Array.isArray(heroImages) ? heroImages : [];
  return DEFAULT_HERO_IMAGES.map((fallback, index) => {
    const item = list[index];
    const imageUrl =
      typeof item?.imageUrl === "string" && item.imageUrl.trim()
        ? item.imageUrl.trim()
        : fallback.imageUrl;
    const altText =
      typeof item?.altText === "string" && item.altText.trim()
        ? item.altText.trim()
        : fallback.altText;

    return { imageUrl, altText };
  });
}

export function normalizeWelcomePopup(popup) {
  const imageUrl =
    typeof popup?.imageUrl === "string" ? popup.imageUrl.trim() : "";
  const isEnabled = Boolean(popup?.isEnabled) && Boolean(imageUrl);
  const updatedAt =
    typeof popup?.updatedAt === "string" ? popup.updatedAt.trim() : "";
  return { isEnabled, imageUrl, updatedAt };
}

export function normalizeTagList(tags) {
  if (!Array.isArray(tags)) return [];
  const seen = new Set();
  const result = [];
  for (const raw of tags) {
    if (typeof raw !== "string") continue;
    const cleaned = raw.replace(/\s+/g, " ").trim().slice(0, 40);
    if (!cleaned) continue;
    const key = cleaned.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    result.push(cleaned);
    if (result.length >= 50) break;
  }
  return result;
}

const heroImageSchema = new mongoose.Schema(
  {
    imageUrl: {
      type: String,
      required: true,
      trim: true,
    },
    altText: {
      type: String,
      default: "",
      trim: true,
    },
  },
  { _id: false }
);

const siteSettingsSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      unique: true,
      default: "global",
    },
    isSiteOnline: {
      type: Boolean,
      default: true,
    },
    maintenanceMessage: {
      type: String,
      default:
        "Our storefront is currently undergoing scheduled maintenance. Please check back shortly.",
    },
    heroImages: {
      type: [heroImageSchema],
      default: () => DEFAULT_HERO_IMAGES.map((item) => ({ ...item })),
    },
    customProductTags: {
      type: [String],
      default: [],
    },
    welcomePopup: {
      isEnabled: {
        type: Boolean,
        default: false,
      },
      imageUrl: {
        type: String,
        default: "",
        trim: true,
      },
      updatedAt: {
        type: String,
        default: "",
      },
    },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Admin",
      default: null,
    },
  },
  baseSchemaOptions
);

export const SiteSettings =
  mongoose.models.SiteSettings ||
  mongoose.model("SiteSettings", siteSettingsSchema);
