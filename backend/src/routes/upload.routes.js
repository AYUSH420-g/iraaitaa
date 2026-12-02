import { Router } from "express";
import { deleteImage, uploadImages } from "../controllers/upload.controller.js";
import { requireAdminAuth } from "../middleware/auth.middleware.js";
import { requireCsrfProtection } from "../middleware/csrf.middleware.js";
import { uploadImageMiddleware } from "../middleware/upload.middleware.js";

const uploadRouter = Router();

uploadRouter.post(
  "/",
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
