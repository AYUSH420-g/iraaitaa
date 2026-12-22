const STYLING_NOTE_SPLIT_REGEX = /(Styling\s+Notes?:?)/gi;
const STYLING_NOTE_MATCH_REGEX = /^Styling\s+Notes?:?$/i;

/**
 * Splits a product description into paragraphs and highlights "Styling Note:" segments.
 *
 * @param {string | null | undefined} description
 * @returns {Array<Array<{ text: string, isHighlighted: boolean }>>}
 */
export function parseProductDescription(description) {
  if (!description || typeof description !== "string") return [];

  return description
    .split(/\r?\n+/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((paragraph) =>
      paragraph
        .split(STYLING_NOTE_SPLIT_REGEX)
        .filter(Boolean)
        .map((part) => ({
          text: part,
          isHighlighted: STYLING_NOTE_MATCH_REGEX.test(part),
        }))
    );
}
