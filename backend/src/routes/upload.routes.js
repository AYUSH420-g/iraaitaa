import { Router } from "express";
import rateLimit from "express-rate-limit";
import { deleteImage, uploadImages } from "../controllers/upload.controller.js";
import { requireAdminAuth } from "../middleware/auth.middleware.js";
import { requireCsrfProtection } from "../middleware/csrf.middleware.js";
import { uploadImageMiddleware } from "../middleware/upload.middleware.js";

const uploadRateLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: {
      code: "TOO_MANY_REQUESTS",
      message: "Too many image upload requests. Please wait a few minutes.",
    },
  },
});

const uploadRouter = Router();

uploadRouter.post(
  "/",
  uploadRateLimiter,
  requireAdminAuth,
  requireCsrfProtection,
  uploadImageMiddleware.array("images", 10),
  uploadImages
);

const imagesRouter = Router();

imagesRouter.delete(
  "/:id",
  requireAdminAuth,
  requireCsrfProtection,
  deleteImage
);

export { uploadRouter, imagesRouter };
