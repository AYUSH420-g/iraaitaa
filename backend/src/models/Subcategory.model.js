import mongoose from "mongoose";
import { baseSchemaOptions } from "./helpers.js";

const subcategorySchema = new mongoose.Schema(
  {
    categoryId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      required: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },
    slug: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
      maxlength: 140,
    },
    image: {
      type: String,
      default: null,
      maxlength: 500,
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

subcategorySchema.index({ categoryId: 1, slug: 1 }, { unique: true });
subcategorySchema.index({ categoryId: 1, isActive: 1, displayOrder: 1 });
subcategorySchema.index({ slug: 1 });

export const Subcategory =
  mongoose.models.Subcategory ||
  mongoose.model("Subcategory", subcategorySchema);
