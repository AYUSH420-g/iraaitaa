import { Router } from "express";
import {
  createEvent,
  deleteEvent,
  listEvents,
  updateEvent,
} from "../controllers/event.controller.js";
import { requireAdminAuth } from "../middleware/auth.middleware.js";
import { requireCsrfProtection } from "../middleware/csrf.middleware.js";

const router = Router();

router.use(requireAdminAuth);

router.get("/", listEvents);
router.post("/", requireCsrfProtection, createEvent);
router.patch("/:id", requireCsrfProtection, updateEvent);
router.delete("/:id", requireCsrfProtection, deleteEvent);

export default router;
