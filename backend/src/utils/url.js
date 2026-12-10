/**
 * Validates that an image URL is either a safe local path (/uploads/... or /images/...)
 * without path traversal/XSS characters, or an http(s) URL.
 */
export function isValidSafeImageUrl(value) {
  if (typeof value !== "string") return false;
  const trimmed = value.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith("/uploads/") || trimmed.startsWith("/images/")) {
    return !trimmed.includes("..") && !/[<>"'`]/.test(trimmed);
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}
