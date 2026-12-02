import { Router } from "express";
import {
  createProduct,
  deleteProduct,
  getProduct,
  listProducts,
  updateProduct,
  updateProductStatus,
} from "../controllers/product.controller.js";
import { requireAdminAuth } from "../middleware/auth.middleware.js";
import { requireCsrfProtection } from "../middleware/csrf.middleware.js";

const router = Router();

router.use(requireAdminAuth);

router.get("/", listProducts);
router.get("/:id", getProduct);
router.post("/", requireCsrfProtection, createProduct);
router.patch("/:id", requireCsrfProtection, updateProduct);
router.patch("/:id/status", requireCsrfProtection, updateProductStatus);
router.delete("/:id", requireCsrfProtection, deleteProduct);

export default router;
