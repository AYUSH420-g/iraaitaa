import { parseProductDescription } from "@/utils/formatDescription";

/**
 * Renders a product description preserving paragraphs and bolding "Styling Note:" labels.
 */
export default function ProductDescription({ description, className = "" }) {
  const paragraphs = parseProductDescription(description);
  if (!paragraphs.length) return null;

  return (
    <div
      className={`mt-4 space-y-3 text-sm leading-relaxed text-muted sm:text-base ${className}`.trim()}
    >
      {paragraphs.map((segments, pIdx) => (
        <p key={pIdx}>
          {segments.map((segment, sIdx) =>
            segment.isHighlighted ? (
              <strong key={sIdx} className="font-semibold text-ink">
                {segment.text}
              </strong>
            ) : (
              segment.text
            )
          )}
        </p>
      ))}
    </div>
  );
}
