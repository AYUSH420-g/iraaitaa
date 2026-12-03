import mongoose from "mongoose";
import { baseSchemaOptions } from "./helpers.js";

const categorySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: 140,
    },
    image: {
      type: String,
      required: true,
      trim: true,
      maxlength: 500,
    },
    imageAlt: {
      type: String,
      default: null,
      maxlength: 255,
    },
    description: {
      type: String,
      default: null,
    },
    displayOrder: {
      type: Number,
      default: 0,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    seoTitle: {
      type: String,
      default: null,
      maxlength: 255,
    },
    metaDescription: {
      type: String,
      default: null,
      maxlength: 500,
    },
  },
  baseSchemaOptions
);

categorySchema.index({ isActive: 1, displayOrder: 1 });

export const Category =
  mongoose.models.Category || mongoose.model("Category", categorySchema);
