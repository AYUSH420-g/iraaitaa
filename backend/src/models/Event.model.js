import mongoose from "mongoose";
import { baseSchemaOptions } from "./helpers.js";

const eventSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200,
    },
    location: {
      type: String,
      required: true,
      trim: true,
      maxlength: 300,
    },
    eventDate: {
      type: Date,
      required: true,
    },
    eventTime: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },
    description: {
      type: String,
      default: null,
      maxlength: 2000,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  baseSchemaOptions
);

eventSchema.index({ isActive: 1, eventDate: 1 });

export const Event =
  mongoose.models.Event || mongoose.model("Event", eventSchema);
