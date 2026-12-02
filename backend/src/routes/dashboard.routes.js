import { Router } from "express";
import { getDashboard } from "../controllers/dashboard.controller.js";
import { requireAdminAuth } from "../middleware/auth.middleware.js";

const router = Router();

router.get("/", requireAdminAuth, getDashboard);

export default router;
