import { Router } from "express";
import {
  createEvent,
  createPastEvent,
  deleteEvent,
  deletePastEvent,
  listEvents,
  listPastEvents,
  updateEvent,
  updatePastEvent,
} from "../controllers/event.controller.js";
import { requireAdminAuth } from "../middleware/auth.middleware.js";
import { requireCsrfProtection } from "../middleware/csrf.middleware.js";

const router = Router();

router.use(requireAdminAuth);

// Register /past routes before /:id so "past" is never treated as an event ID
router.get("/past", listPastEvents);
router.post("/past", requireCsrfProtection, createPastEvent);
router.patch("/past/:id", requireCsrfProtection, updatePastEvent);
router.delete("/past/:id", requireCsrfProtection, deletePastEvent);

router.get("/", listEvents);
router.post("/", requireCsrfProtection, createEvent);
router.patch("/:id", requireCsrfProtection, updateEvent);
router.delete("/:id", requireCsrfProtection, deleteEvent);

export default router;
