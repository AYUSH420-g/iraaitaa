import mongoose from "mongoose";
import { baseSchemaOptions } from "./helpers.js";

const auditLogSchema = new mongoose.Schema(
  {
    adminId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Admin",
      default: null,
    },
    action: {
      type: String,
      required: true,
      maxlength: 100,
    },
    entityType: {
      type: String,
      required: true,
      maxlength: 80,
    },
    entityId: {
      type: String,
      required: true,
      maxlength: 100,
    },
    details: {
      type: mongoose.Schema.Types.Mixed,
      default: null,
    },
  },
  baseSchemaOptions
);

auditLogSchema.index({ entityType: 1, entityId: 1 });
auditLogSchema.index({ adminId: 1, createdAt: -1 });

export const AuditLog =
  mongoose.models.AuditLog || mongoose.model("AuditLog", auditLogSchema);
