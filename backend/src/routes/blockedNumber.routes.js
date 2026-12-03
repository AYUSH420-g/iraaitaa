import { Router } from "express";
import { requireAdminAuth } from "../middleware/auth.middleware.js";
import { requireCsrfProtection } from "../middleware/csrf.middleware.js";
import {
  createBlockedNumber,
  deleteBlockedNumber,
  getBlockedNumbers,
} from "../controllers/blockedNumber.controller.js";

const router = Router();

router.use(requireAdminAuth);

router.get("/", getBlockedNumbers);
router.post("/", requireCsrfProtection, createBlockedNumber);
router.delete("/:id", requireCsrfProtection, deleteBlockedNumber);

export default router;
