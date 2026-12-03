import mongoose from "mongoose";
import { baseSchemaOptions } from "./helpers.js";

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
