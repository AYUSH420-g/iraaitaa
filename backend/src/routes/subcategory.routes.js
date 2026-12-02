import { Router } from "express";
import {
  createSubcategory,
  deleteSubcategory,
  listSubcategories,
  reorderSubcategories,
  updateSubcategory,
} from "../controllers/category.controller.js";
import { requireAdminAuth } from "../middleware/auth.middleware.js";
import { requireCsrfProtection } from "../middleware/csrf.middleware.js";

const router = Router();

router.use(requireAdminAuth);

router.get("/", listSubcategories);
router.post("/", requireCsrfProtection, createSubcategory);
router.patch("/reorder", requireCsrfProtection, reorderSubcategories);
router.patch("/:id", requireCsrfProtection, updateSubcategory);
router.delete("/:id", requireCsrfProtection, deleteSubcategory);

export default router;
