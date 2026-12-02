import { serializeJsonLd } from "@/utils/sanitize";

export default function JsonLd({ data }) {
  if (!data) return null;

  return (
    <script
      type="application/ld+json"
      // Safe serialization escapes "<" to "\u003c"
      dangerouslySetInnerHTML={{ __html: serializeJsonLd(data) }}
    />
  );
}
