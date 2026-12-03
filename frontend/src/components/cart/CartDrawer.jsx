"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  X,
} from "lucide-react";
import ProductImage from "@/components/products/ProductImage";
import { useCart } from "@/context/CartContext";
import { ROUTES } from "@/config/routes";
import { buildWhatsAppEnquiryUrl } from "@/config/site";
import { formatPriceINR } from "@/utils/formatPrice";

export default function CartDrawer() {
  const {
    items,
    totalItems,
    subtotal,
    isCartOpen,
    closeCart,
    updateQuantity,
    removeItem,
    clearCart,
  } = useCart();

  const [customerPhone, setCustomerPhone] = useState("");
  const [phoneError, setPhoneError] = useState("");
  const [isCheckingPhone, setIsCheckingPhone] = useState(false);

  useEffect(() => {
    if (!isCartOpen) return undefined;

    function handleKeyDown(event) {
      if (event.key === "Escape") {
        closeCart();
      }
    }

    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = "";
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isCartOpen, closeCart]);

  if (!isCartOpen) return null;

  const whatsappSummary = items
    .map(
      (item, idx) =>
        `${idx + 1}. ${item.name} — Qty: ${item.quantity} — ${formatPriceINR(
          item.price * item.quantity
        )}`
    )
    .join("\n");

  const whatsappOrderUrl = buildWhatsAppEnquiryUrl(
    `Hello Iraaitaa Concierge, I would like to order / enquire about these pieces from my bag:\n\n${whatsappSummary}\n\nTotal: ${formatPriceINR(
      subtotal
    )}${customerPhone.trim() ? `\nMy Number: ${customerPhone.trim()}` : ""}`
  );

  async function handleWhatsAppEnquiry(event) {
    event.preventDefault();
    setPhoneError("");

    const digits = customerPhone.replace(/\D/g, "");
    if (digits.length !== 10) {
      setPhoneError("Please enter a valid 10-digit mobile number.");
      return;
    }

    setIsCheckingPhone(true);
    try {
      const res = await fetch("/api/check-phone-block", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone: customerPhone }),
      });
      const payload = await res.json().catch(() => null);
      if (payload?.data?.blocked) {
        setPhoneError(
          payload.data.message ||
            "This phone number is blocked from sending messages or enquiries."
        );
        return;
      }

      window.open(whatsappOrderUrl, "_blank", "noopener,noreferrer");
    } catch {
      setPhoneError("Unable to verify number right now. Please try again.");
    } finally {
      setIsCheckingPhone(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping Bag"
    >
      <div
        className="fixed inset-0 bg-ink/50 backdrop-blur-[1px]"
        onClick={closeCart}
        aria-hidden="true"
      />

      <div className="relative z-10 flex h-full w-full max-w-md flex-col bg-surface shadow-2xl">
        {/* Drawer Header */}
        <div className="flex items-center justify-between border-b border-border-subtle px-5 py-4">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-gold-text" aria-hidden="true" />
            <h2 className="font-serif text-lg font-normal text-ink">
              Your Bag ({totalItems})
            </h2>
          </div>
          <button
            type="button"
            onClick={closeCart}
            aria-label="Close bag"
            className="flex h-9 w-9 items-center justify-center text-ink transition-colors hover:bg-bg-secondary"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Drawer Body */}
        <div className="flex-1 overflow-y-auto px-5 py-4">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center py-12 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-bg-secondary text-gold-text">
                <ShoppingBag className="h-7 w-7" aria-hidden="true" />
              </div>
              <p className="mt-4 font-serif text-xl text-ink">
                Your bag is empty
              </p>
              <p className="mt-1.5 max-w-xs text-sm text-muted">
                Explore our handcrafted rings, earrings, necklaces, and bridal
                sets to add pieces to your bag.
              </p>
              <Link
                href={ROUTES.PRODUCTS}
                onClick={closeCart}
                className="mt-6 inline-flex min-h-10 items-center justify-center border border-ink bg-ink px-6 text-xs font-medium uppercase tracking-[0.14em] text-bg-primary transition-colors hover:border-gold hover:bg-gold hover:text-ink"
              >
                Explore Jewellery
              </Link>
            </div>
          ) : (
            <ul className="divide-y divide-border-subtle">
              {items.map((item) => {
                const productHref = ROUTES.PRODUCT_DETAIL(item.slug);
                return (
                  <li key={item.id} className="flex gap-3.5 py-4">
                    <Link
                      href={productHref}
                      onClick={closeCart}
                      className="relative h-24 w-20 shrink-0 overflow-hidden border border-border-subtle bg-bg-secondary"
                    >
                      <ProductImage
                        src={item.image}
                        alt={item.name}
                        sizes="80px"
                      />
                    </Link>

                    <div className="flex min-w-0 flex-1 flex-col justify-between">
                      <div className="flex items-start justify-between gap-2">
                        <Link
                          href={productHref}
                          onClick={closeCart}
                          className="line-clamp-2 font-serif text-sm text-ink hover:text-gold-text"
                        >
                          {item.name}
                        </Link>
                        <button
                          type="button"
                          onClick={() => removeItem(item.id)}
                          aria-label={`Remove ${item.name} from bag`}
                          className="shrink-0 p-1 text-muted transition-colors hover:text-error"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>

                      <div className="mt-2 flex items-center justify-between gap-3">
                        <div className="inline-flex items-center border border-border-strong bg-bg-primary">
                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(item.id, item.quantity - 1)
                            }
                            aria-label={`Decrease quantity of ${item.name}`}
                            className="flex h-7 w-7 items-center justify-center text-ink hover:bg-bg-secondary"
                          >
                            <Minus className="h-3 w-3" aria-hidden="true" />
                          </button>
                          <span className="min-w-7 text-center text-xs font-medium text-ink">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(item.id, item.quantity + 1)
                            }
                            aria-label={`Increase quantity of ${item.name}`}
                            className="flex h-7 w-7 items-center justify-center text-ink hover:bg-bg-secondary"
                          >
                            <Plus className="h-3 w-3" aria-hidden="true" />
                          </button>
                        </div>

                        <span className="text-sm font-semibold text-ink">
                          {formatPriceINR(item.price * item.quantity)}
                        </span>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Drawer Footer */}
        {items.length > 0 ? (
          <form
            onSubmit={handleWhatsAppEnquiry}
            className="border-t border-border-subtle bg-bg-primary px-5 py-4"
          >
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted">Estimated Subtotal</span>
              <span className="text-base font-semibold text-ink">
                {formatPriceINR(subtotal)}
              </span>
            </div>

            <div className="mt-3">
              <label
                htmlFor="cart-customer-phone"
                className="block text-[11px] font-medium uppercase tracking-[0.1em] text-muted"
              >
                Your 10-Digit WhatsApp Number
              </label>
              <input
                id="cart-customer-phone"
                type="tel"
                inputMode="numeric"
                pattern="\d{10}"
                maxLength={10}
                required
                value={customerPhone}
                onChange={(e) => {
                  const onlyDigits = e.target.value.replace(/\D/g, "").slice(0, 10);
                  setCustomerPhone(onlyDigits);
                  if (phoneError) setPhoneError("");
                }}
                placeholder="10-digit mobile number (e.g. 9876543210)"
                className="mt-1 h-9 w-full border border-border-strong bg-surface px-3 text-sm text-ink placeholder:text-muted focus:border-ink focus:outline-none"
              />
            </div>

            {phoneError ? (
              <p
                role="alert"
                className="mt-2 border border-error/30 bg-error/10 px-2.5 py-1.5 text-xs text-error"
              >
                {phoneError}
              </p>
            ) : null}

            <button
              type="submit"
              disabled={isCheckingPhone}
              className="mt-3 flex min-h-11 w-full items-center justify-center gap-2 border border-ink bg-ink px-5 text-xs font-medium uppercase tracking-[0.14em] text-bg-primary transition-colors hover:border-gold hover:bg-gold hover:text-ink disabled:opacity-50"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              <span>
                {isCheckingPhone ? "Checking..." : "Order / Enquire on WhatsApp"}
              </span>
            </button>

            <div className="mt-3 flex items-center justify-between text-xs">
              <button
                type="button"
                onClick={closeCart}
                className="font-medium text-ink underline underline-offset-4 hover:text-gold-text"
              >
                Continue Shopping
              </button>
              <button
                type="button"
                onClick={clearCart}
                className="text-muted hover:text-error"
              >
                Clear Bag
              </button>
            </div>
          </form>
        ) : null}
      </div>
    </div>
  );
}
