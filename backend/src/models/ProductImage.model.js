import mongoose from "mongoose";
import { baseSchemaOptions } from "./helpers.js";

const productImageSchema = new mongoose.Schema(
  {
    productId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: true,
      index: true,
    },
    imageUrl: {
      type: String,
      required: true,
      maxlength: 500,
    },
    altText: {
      type: String,
      default: null,
      maxlength: 255,
    },
    displayOrder: {
      type: Number,
      default: 0,
    },
    isPrimary: {
      type: Boolean,
      default: false,
    },
  },
  baseSchemaOptions
);

productImageSchema.index({ productId: 1, displayOrder: 1 });

export const ProductImage =
  mongoose.models.ProductImage ||
  mongoose.model("ProductImage", productImageSchema);
