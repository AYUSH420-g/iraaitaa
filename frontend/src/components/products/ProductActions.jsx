"use client";

import { useState } from "react";
import { Check, MessageCircle, Share2 } from "lucide-react";
import { buildWhatsAppEnquiryUrl } from "@/config/site";
import { ROUTES } from "@/config/routes";
import { EXTERNAL_LINK_PROPS } from "@/utils/sanitize";

export default function ProductActions({ product }) {
  const [shareStatus, setShareStatus] = useState("");

  const whatsappUrl = buildWhatsAppEnquiryUrl(
    `Hello, I would like to enquire about ${product.name} (SKU: ${product.sku}).`
  );

  async function handleShare() {
    const shareUrl =
      typeof window !== "undefined" ? window.location.href : "";
    try {
      if (navigator.share) {
        await navigator.share({
          title: product.name,
          text: product.shortDescription || product.name,
          url: shareUrl,
        });
        setShareStatus("Shared");
      } else if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareUrl);
        setShareStatus("Link copied");
      }
    } catch {
      // User dismissed share sheet or clipboard unavailable
    } finally {
      setTimeout(() => setShareStatus(""), 2500);
    }
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-col gap-3 sm:flex-row">
        <a
          href={whatsappUrl}
          {...EXTERNAL_LINK_PROPS}
          className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 border border-ink bg-ink px-6 text-xs font-medium uppercase tracking-[0.14em] text-bg-primary transition-colors hover:border-gold hover:bg-gold hover:text-ink"
        >
          <MessageCircle className="h-4 w-4" aria-hidden="true" />
          Enquire Now on WhatsApp
        </a>

        <button
          type="button"
          onClick={handleShare}
          className="inline-flex min-h-12 items-center justify-center gap-2 border border-border-strong bg-surface px-5 text-xs font-medium uppercase tracking-[0.14em] text-ink transition-colors hover:border-ink"
        >
          {shareStatus ? (
            <>
              <Check className="h-4 w-4 text-success" aria-hidden="true" />
              <span>{shareStatus}</span>
            </>
          ) : (
            <>
              <Share2 className="h-4 w-4" aria-hidden="true" />
              <span>Share</span>
            </>
          )}
        </button>
      </div>

      <p className="text-xs text-muted">
        Prefer an atelier appointment?{" "}
        <a
          href={ROUTES.CONTACT}
          className="font-medium text-ink underline underline-offset-4 hover:text-gold-text"
        >
          View concierge contact details
        </a>
        .
      </p>
    </div>
  );
}
