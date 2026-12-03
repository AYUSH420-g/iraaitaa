import mongoose from "mongoose";
import { env } from "./env.js";

let connectPromise = null;

export async function connectDatabase() {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }
  if (!connectPromise) {
    connectPromise = mongoose
      .connect(env.mongodbUri, {
        serverSelectionTimeoutMS: 5000,
      })
      .finally(() => {
        connectPromise = null;
      });
  }
  return connectPromise;
}

export async function disconnectDatabase() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
}
