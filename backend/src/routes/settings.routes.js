import { Router } from "express";
import {
  getSettings,
  patchHeroImages,
  patchSiteStatus,
  patchWelcomePopup,
  postCustomTag,
  removeCustomTag,
} from "../controllers/dashboard.controller.js";
import { requireAdminAuth } from "../middleware/auth.middleware.js";
import { requireCsrfProtection } from "../middleware/csrf.middleware.js";

const router = Router();

router.use(requireAdminAuth);

router.get("/", getSettings);
router.patch("/site-status", requireCsrfProtection, patchSiteStatus);
router.patch("/hero-images", requireCsrfProtection, patchHeroImages);
router.patch("/popup", requireCsrfProtection, patchWelcomePopup);
router.post("/custom-tags", requireCsrfProtection, postCustomTag);
router.delete("/custom-tags", requireCsrfProtection, removeCustomTag);

export default router;
