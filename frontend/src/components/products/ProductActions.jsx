"use client";

import { useState } from "react";
import { Check, MessageCircle, Share2, ShoppingBag } from "lucide-react";
import WhatsAppConsentButton from "@/components/ui/WhatsAppConsentButton";
import { useCart } from "@/context/CartContext";
import { buildWhatsAppEnquiryUrl } from "@/config/site";
import { ROUTES } from "@/config/routes";

export default function ProductActions({ product }) {
  const { addItem, openCart } = useCart();
  const [shareStatus, setShareStatus] = useState("");
  const [justAdded, setJustAdded] = useState(false);
  const isOutOfStock = product.availability === "out_of_stock";

  function handleAddToCart() {
    if (isOutOfStock) return;
    addItem(product, 1);
    setJustAdded(true);
    openCart();
    setTimeout(() => setJustAdded(false), 1800);
  }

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
          text: product.name,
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
      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
        <button
          type="button"
          onClick={handleAddToCart}
          disabled={isOutOfStock}
          className={`inline-flex min-h-12 min-w-[190px] flex-1 items-center justify-center gap-2 whitespace-nowrap border px-6 text-xs font-medium uppercase tracking-[0.14em] transition-colors ${
            isOutOfStock
              ? "cursor-not-allowed border-border-subtle bg-bg-secondary text-muted"
              : "border-ink bg-ink text-bg-primary hover:border-gold hover:bg-gold hover:text-ink"
          }`}
        >
          {isOutOfStock ? (
            "Out of Stock"
          ) : justAdded ? (
            <>
              <Check className="h-4 w-4" aria-hidden="true" />
              <span>Added to Bag</span>
            </>
          ) : (
            <>
              <ShoppingBag className="h-4 w-4" aria-hidden="true" />
              <span>Add to Cart</span>
            </>
          )}
        </button>

        <WhatsAppConsentButton
          href={whatsappUrl}
          className="inline-flex min-h-12 items-center justify-center gap-2 border border-border-strong bg-surface px-5 text-xs font-medium uppercase tracking-[0.14em] text-ink transition-colors hover:border-ink"
        >
          <MessageCircle className="h-4 w-4 text-gold-text" aria-hidden="true" />
          WhatsApp
        </WhatsAppConsentButton>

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
