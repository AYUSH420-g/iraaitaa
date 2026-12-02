import crypto from "node:crypto";
import { env } from "../config/env.js";

/**
 * Generates a cryptographically strong random hex token.
 */
export function generateRandomToken(byteLength = 32) {
  return crypto.randomBytes(byteLength).toString("hex");
}

/**
 * Computes a keyed HMAC-SHA256 digest of a session token for database storage.
 */
export function hashSessionToken(rawToken) {
  return crypto
    .createHmac("sha256", env.session.secret)
    .update(rawToken)
    .digest("hex");
}

/**
 * Constant-time string comparison for CSRF tokens.
 */
export function safeCompare(a, b) {
  if (typeof a !== "string" || typeof b !== "string") return false;
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}
