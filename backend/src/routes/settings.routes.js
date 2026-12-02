import { Router } from "express";
import {
  getSettings,
  patchSiteStatus,
} from "../controllers/dashboard.controller.js";
import { requireAdminAuth } from "../middleware/auth.middleware.js";
import { requireCsrfProtection } from "../middleware/csrf.middleware.js";

const router = Router();

router.use(requireAdminAuth);

router.get("/", getSettings);
router.patch("/site-status", requireCsrfProtection, patchSiteStatus);

export default router;
