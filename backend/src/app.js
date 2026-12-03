import express from "express";
import helmet from "helmet";
import cors from "cors";
import cookieParser from "cookie-parser";
import { env } from "./config/env.js";
import healthRoutes from "./routes/health.routes.js";
import authRoutes from "./routes/auth.routes.js";
import dashboardRoutes from "./routes/dashboard.routes.js";
import settingsRoutes from "./routes/settings.routes.js";
import productRoutes from "./routes/product.routes.js";
import categoryRoutes from "./routes/category.routes.js";
import subcategoryRoutes from "./routes/subcategory.routes.js";
import blockedNumberRoutes from "./routes/blockedNumber.routes.js";
import { uploadRouter, imagesRouter } from "./routes/upload.routes.js";
import publicRoutes from "./routes/public.routes.js";
import {
  errorHandler,
  notFoundHandler,
} from "./middleware/error.middleware.js";
import { ForbiddenError } from "./utils/errors.js";

export function createApp() {
  const app = express();

  app.set("trust proxy", 1);
  app.disable("x-powered-by");

  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: "cross-origin" },
    })
  );

  app.use(
    cors({
      origin(origin, callback) {
        if (!origin || env.corsOrigins.includes(origin)) {
          return callback(null, true);
        }
        return callback(new ForbiddenError("Origin not allowed by CORS"));
      },
      credentials: true,
      methods: ["GET", "POST", "PATCH", "PUT", "DELETE", "OPTIONS"],
      allowedHeaders: ["Content-Type", "X-CSRF-Token"],
    })
  );

  app.use(cookieParser());
  app.use(express.json({ limit: "1mb" }));
  app.use(express.urlencoded({ extended: false, limit: "1mb" }));

  // Serve validated local uploads
  app.use("/uploads", express.static(env.uploadsDir));

  // Health & Admin Routes
  app.use("/api/health", healthRoutes);
  app.use("/api/admin/auth", authRoutes);
  app.use("/api/admin/dashboard", dashboardRoutes);
  app.use("/api/admin/settings", settingsRoutes);
  app.use("/api/admin/products", productRoutes);
  app.use("/api/admin/categories", categoryRoutes);
  app.use("/api/admin/subcategories", subcategoryRoutes);
  app.use("/api/admin/blocked-numbers", blockedNumberRoutes);
  app.use("/api/admin/upload", uploadRouter);
  app.use("/api/admin/images", imagesRouter);

  // Public Storefront APIs (maintenance-enforced)
  app.use("/api", publicRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
