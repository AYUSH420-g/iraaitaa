import mongoose from "mongoose";
import { baseSchemaOptions } from "./helpers.js";

const blockedNumberSchema = new mongoose.Schema(
  {
    phone: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      maxlength: 20,
    },
    last10: {
      type: String,
      default: null,
      index: true,
      maxlength: 10,
    },
    rawPhone: {
      type: String,
      required: true,
      trim: true,
      maxlength: 30,
    },
    reason: {
      type: String,
      default: "",
      trim: true,
      maxlength: 300,
    },
    blockedByAdminId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Admin",
      default: null,
    },
  },
  baseSchemaOptions
);

export const BlockedNumber =
  mongoose.models.BlockedNumber ||
  mongoose.model("BlockedNumber", blockedNumberSchema);
