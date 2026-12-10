import mongoose from "mongoose";
import { baseSchemaOptions } from "./helpers.js";

const productSchema = new mongoose.Schema(
  {
    categoryId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      required: true,
    },
    subcategoryId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Subcategory",
      required: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: 220,
    },
    sku: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
      maxlength: 80,
    },
    price: {
      type: Number,
      required: true,
      min: 0,
    },
    originalPrice: {
      type: Number,
      default: null,
    },
    shortDescription: {
      type: String,
      default: null,
      maxlength: 500,
    },
    description: {
      type: String,
      required: true,
    },
    metalType: {
      type: String,
      default: null,
      maxlength: 120,
    },
    purity: {
      type: String,
      default: null,
      maxlength: 80,
    },
    weight: {
      type: Number,
      default: null,
    },
    weightUnit: {
      type: String,
      default: "g",
      maxlength: 20,
    },
    size: {
      type: String,
      default: null,
      maxlength: 120,
    },
    gemstone: {
      type: String,
      default: null,
      maxlength: 160,
    },
    careInstructions: {
      type: String,
      default: null,
    },
    availability: {
      type: String,
      enum: ["IN_STOCK", "MADE_TO_ORDER", "OUT_OF_STOCK"],
      default: "IN_STOCK",
    },
    stockQuantity: {
      type: Number,
      min: 1,
      max: 10,
      default: null,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    isFeatured: {
      type: Boolean,
      default: false,
    },
    isNewArrival: {
      type: Boolean,
      default: false,
    },
    isBestSeller: {
      type: Boolean,
      default: false,
    },
    isTopRated: {
      type: Boolean,
      default: false,
    },
    isTrending: {
      type: Boolean,
      default: false,
    },
    customTags: {
      type: [String],
      default: [],
    },
    displayOrder: {
      type: Number,
      default: 0,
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
    deletedAt: {
      type: Date,
      default: null,
    },
  },
  baseSchemaOptions
);

productSchema.index({ isActive: 1, deletedAt: 1, displayOrder: 1 });
productSchema.index({ categoryId: 1, isActive: 1, deletedAt: 1 });
productSchema.index({ subcategoryId: 1, isActive: 1, deletedAt: 1 });
productSchema.index({ price: 1 });
productSchema.index({ isFeatured: 1, isActive: 1, deletedAt: 1 });
productSchema.index({ isNewArrival: 1, isActive: 1, deletedAt: 1 });
productSchema.index({ isBestSeller: 1, isActive: 1, deletedAt: 1 });
productSchema.index({ isTopRated: 1, isActive: 1, deletedAt: 1 });
productSchema.index({ isTrending: 1, isActive: 1, deletedAt: 1 });

export const Product =
  mongoose.models.Product || mongoose.model("Product", productSchema);
