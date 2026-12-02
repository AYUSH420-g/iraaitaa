/**
 * Safely serializes JSON-LD payloads by escaping closing tag sequences.
 */
export function serializeJsonLd(data) {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

/**
 * Trims and bounds free-text search/filter input safely.
 */
export function sanitizeTextInput(value, maxLength = 120) {
  if (typeof value !== "string") {
    return "";
  }
  return value.replace(/[<>]/g, "").trim().slice(0, maxLength);
}

/**
 * Returns safe external link props for opening external URLs.
 */
export const EXTERNAL_LINK_PROPS = {
  target: "_blank",
  rel: "noopener noreferrer",
};
