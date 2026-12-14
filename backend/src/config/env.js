import dotenv from "dotenv";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, "../../.env") });

const isProduction = process.env.NODE_ENV === "production";

if (isProduction && !process.env.SESSION_SECRET) {
  throw new Error("SESSION_SECRET environment variable is required in production.");
}

if (isProduction && !process.env.MONGODB_URI) {
  throw new Error("MONGODB_URI environment variable is required in production.");
}

function parseCloudinaryUrl(rawUrl) {
  if (!rawUrl || typeof rawUrl !== "string") return {};
  try {
    const parsed = new URL(rawUrl.trim());
    if (parsed.protocol !== "cloudinary:") return {};
    return {
      cloudName: decodeURIComponent(parsed.hostname || ""),
      apiKey: decodeURIComponent(parsed.username || ""),
      apiSecret: decodeURIComponent(parsed.password || ""),
    };
  } catch {
    return {};
  }
}

const cloudinaryFromUrl = parseCloudinaryUrl(process.env.CLOUDINARY_URL);

export const env = {
  nodeEnv: process.env.NODE_ENV || "development",
  isProduction,
  port: Number(process.env.PORT) || 5001,
  mongodbUri:
    process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/iraaitaa_db",
  corsOrigins: Array.from(
    new Set([
      ...(process.env.CORS_ORIGIN || "http://localhost:3000")
        .split(",")
        .map((origin) => origin.trim())
        .filter(Boolean),
      ...(isProduction
        ? [
            "https://iraaitaa.com",
            "https://www.iraaitaa.com",
            "https://iraaitaa.vercel.app",
          ]
        : []),
    ])
  ),
  session: {
    cookieName: process.env.SESSION_COOKIE_NAME || "iraaitaa_admin_sid",
    ttlHours: Math.max(1, Number(process.env.SESSION_TTL_HOURS) || 12),
    recentAuthMinutes: Math.max(
      1,
      Number(process.env.RECENT_AUTH_WINDOW_MINUTES) || 15
    ),
    secret:
      process.env.SESSION_SECRET ||
      "dev-only-session-secret-change-before-production",
  },
  uploadsDir: path.resolve(__dirname, "../../uploads"),
  cloudinary: {
    cloudName: (
      process.env.CLOUDINARY_CLOUD_NAME ||
      cloudinaryFromUrl.cloudName ||
      ""
    ).trim(),
    apiKey: (
      process.env.CLOUDINARY_API_KEY ||
      cloudinaryFromUrl.apiKey ||
      ""
    ).trim(),
    apiSecret: (
      process.env.CLOUDINARY_API_SECRET ||
      cloudinaryFromUrl.apiSecret ||
      ""
    ).trim(),
    folder: (process.env.CLOUDINARY_FOLDER || "iraaitaa")
      .trim()
      .replace(/^\/+|\/+$/g, ""),
  },
};
