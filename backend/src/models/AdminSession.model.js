import mongoose from "mongoose";
import { baseSchemaOptions } from "./helpers.js";

const adminSessionSchema = new mongoose.Schema(
  {
    adminId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Admin",
      required: true,
      index: true,
    },
    tokenHash: {
      type: String,
      required: true,
      unique: true,
    },
    csrfToken: {
      type: String,
      required: true,
    },
    lastAuthenticatedAt: {
      type: Date,
      default: Date.now,
    },
    expiresAt: {
      type: Date,
      required: true,
    },
    revokedAt: {
      type: Date,
      default: null,
    },
    ipAddress: {
      type: String,
      default: null,
    },
    userAgent: {
      type: String,
      default: null,
    },
  },
  baseSchemaOptions
);

adminSessionSchema.index({ adminId: 1, revokedAt: 1, expiresAt: 1 });

export const AdminSession =
  mongoose.models.AdminSession ||
  mongoose.model("AdminSession", adminSessionSchema);
