import mongoose from "mongoose";
import { baseSchemaOptions } from "./helpers.js";

export const MAX_PAST_EVENT_LOCATIONS = 5;
export const MAX_PAST_EVENT_IMAGES_PER_LOCATION = 2;

const pastEventImageSchema = new mongoose.Schema(
  {
    imageUrl: {
      type: String,
      required: true,
      trim: true,
      maxlength: 500,
    },
    altText: {
      type: String,
      default: null,
      trim: true,
      maxlength: 255,
    },
  },
  { _id: false }
);

const pastEventSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200,
    },
    location: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200,
    },
    images: {
      type: [pastEventImageSchema],
      required: true,
      validate: {
        validator(val) {
          return (
            Array.isArray(val) &&
            val.length >= 1 &&
            val.length <= MAX_PAST_EVENT_IMAGES_PER_LOCATION
          );
        },
        message: `Each past event location must have 1 to ${MAX_PAST_EVENT_IMAGES_PER_LOCATION} photos.`,
      },
    },
    displayOrder: {
      type: Number,
      default: 0,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  baseSchemaOptions
);

pastEventSchema.index({ isActive: 1, displayOrder: 1, createdAt: -1 });

export const PastEvent =
  mongoose.models.PastEvent || mongoose.model("PastEvent", pastEventSchema);
