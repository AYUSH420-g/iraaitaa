import { Router } from "express";
import { checkMaintenanceMode } from "../middleware/maintenance.middleware.js";
import {
  getPublicProduct,
  getSiteStatus,
  listPublicCategories,
  listPublicProducts,
  listPublicSubcategories,
  searchPublic,
} from "../controllers/public.controller.js";
import { checkPhoneBlock } from "../controllers/blockedNumber.controller.js";

const router = Router();

// Always readable so Next.js proxy & maintenance page can inspect live site status
router.get("/site-settings", getSiteStatus);

// Public catalog endpoints blocked with HTTP 503 when Website is OFF
router.get("/products", checkMaintenanceMode, listPublicProducts);
router.get("/products/:slug", checkMaintenanceMode, getPublicProduct);
router.get("/categories", checkMaintenanceMode, listPublicCategories);
router.get(
  "/categories/:slug/subcategories",
  checkMaintenanceMode,
  listPublicSubcategories
);
router.get("/search", checkMaintenanceMode, searchPublic);
router.post("/check-phone-block", checkMaintenanceMode, checkPhoneBlock);

export default router;
