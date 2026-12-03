import mongoose from "mongoose";
import { baseSchemaOptions } from "./helpers.js";

const adminSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: 255,
    },
    passwordHash: {
      type: String,
      required: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    twoFactorEnabled: {
      type: Boolean,
      default: false,
    },
    totpSecret: {
      type: String,
      default: null,
    },
    totpPendingSecret: {
      type: String,
      default: null,
    },
  },
  baseSchemaOptions
);

export const Admin =
  mongoose.models.Admin || mongoose.model("Admin", adminSchema);
