import { Router } from "express";
import rateLimit from "express-rate-limit";
import {
  disableTwoFactor,
  enableTwoFactor,
  login,
  logout,
  me,
  setupTwoFactor,
} from "../controllers/auth.controller.js";
import { requireAdminAuth } from "../middleware/auth.middleware.js";
import { requireCsrfProtection } from "../middleware/csrf.middleware.js";

const router = Router();

const loginRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  skipSuccessfulRequests: true,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: {
      code: "TOO_MANY_REQUESTS",
      message: "Too many failed login attempts. Please try again in 15 minutes.",
    },
  },
});

const twoFactorRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 15,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: {
      code: "TOO_MANY_REQUESTS",
      message: "Too many 2FA verification attempts. Please try again later.",
    },
  },
});

router.post("/login", loginRateLimiter, login);
router.post("/logout", requireAdminAuth, requireCsrfProtection, logout);
router.get("/me", requireAdminAuth, me);
router.post(
  "/2fa/setup",
  twoFactorRateLimiter,
  requireAdminAuth,
  requireCsrfProtection,
  setupTwoFactor
);
router.post(
  "/2fa/enable",
  twoFactorRateLimiter,
  requireAdminAuth,
  requireCsrfProtection,
  enableTwoFactor
);
router.post(
  "/2fa/disable",
  twoFactorRateLimiter,
  requireAdminAuth,
  requireCsrfProtection,
  disableTwoFactor
);

export default router;
