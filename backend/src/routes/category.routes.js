import { Router } from "express";
import {
  createCategory,
  deleteCategory,
  listCategories,
  reorderCategories,
  updateCategory,
} from "../controllers/category.controller.js";
import { requireAdminAuth } from "../middleware/auth.middleware.js";
import { requireCsrfProtection } from "../middleware/csrf.middleware.js";

const router = Router();

router.use(requireAdminAuth);

router.get("/", listCategories);
router.post("/", requireCsrfProtection, createCategory);
router.patch("/reorder", requireCsrfProtection, reorderCategories);
router.patch("/:id", requireCsrfProtection, updateCategory);
router.delete("/:id", requireCsrfProtection, deleteCategory);

export default router;
