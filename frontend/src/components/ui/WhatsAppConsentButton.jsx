"use client";

import { useEffect, useId, useState } from "react";
import { createPortal } from "react-dom";
import { MessageCircle, ShieldCheck, X } from "lucide-react";
import PolicyConsentCheckbox from "@/components/ui/PolicyConsentCheckbox";
import { validateWhatsAppConsent } from "@/utils/whatsappOrder";

/**
 * Button that gates any WhatsApp enquiry behind explicit agreement to
 * Iraaitaa's Terms & Conditions and Privacy Policy.
 */
export default function WhatsAppConsentButton({
  href,
  className = "",
  children,
  ariaLabel,
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const [consentError, setConsentError] = useState(undefined);
  const titleId = useId();
  const checkboxId = useId();

  useEffect(() => {
    if (!isOpen) return undefined;

    function handleKeyDown(event) {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isOpen]);

  function handleOpen() {
    setAgreed(false);
    setConsentError(undefined);
    setIsOpen(true);
  }

  function handleClose() {
    setIsOpen(false);
    setConsentError(undefined);
  }

  function handleToggleConsent(nextChecked) {
    setAgreed(nextChecked);
    if (nextChecked && consentError) {
      setConsentError(undefined);
    }
  }

  function handleSubmit(event) {
    event.preventDefault();
    const consent = validateWhatsAppConsent(agreed);
    if (!consent.valid) {
      setConsentError(consent.error);
      return;
    }

    const popup = window.open(href, "_blank", "noopener,noreferrer");
    if (!popup) {
      window.location.href = href;
    }
    setIsOpen(false);
  }

  return (
    <>
      <button
        type="button"
        onClick={handleOpen}
        aria-label={ariaLabel}
        className={className}
      >
        {children}
      </button>

      {isOpen && typeof document !== "undefined"
        ? createPortal(
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby={titleId}
              className="fixed inset-0 z-[70] flex items-center justify-center p-4 text-left text-ink"
            >
              <div
                className="fixed inset-0 bg-ink/55 backdrop-blur-[1px]"
                aria-hidden="true"
                onClick={handleClose}
              />

              <div className="relative z-10 w-full max-w-md border border-border-strong bg-surface p-6 shadow-2xl">
                <div className="flex items-start justify-between gap-3 border-b border-border-subtle pb-3.5">
                  <div>
                    <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-gold-text">
                      <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>WhatsApp Enquiry</span>
                    </div>
                    <h3
                      id={titleId}
                      className="mt-1 font-serif text-xl font-normal text-ink"
                    >
                      Confirm Before Continuing
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={handleClose}
                    aria-label="Close WhatsApp confirmation"
                    className="flex h-8 w-8 items-center justify-center text-muted hover:text-ink"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>

                <p className="mt-3 text-xs leading-relaxed text-muted">
                  Please confirm that you have read and agree to our store
                  policies before sending your enquiry on WhatsApp.
                </p>

                <form onSubmit={handleSubmit} noValidate className="mt-4 space-y-5">
                  <div className="border border-border-subtle bg-bg-primary p-3.5">
                    <PolicyConsentCheckbox
                      id={checkboxId}
                      checked={agreed}
                      onChange={handleToggleConsent}
                      error={consentError}
                    />
                  </div>

                  <div className="flex flex-col-reverse gap-2.5 border-t border-border-subtle pt-4 sm:flex-row sm:justify-end">
                    <button
                      type="button"
                      onClick={handleClose}
                      className="inline-flex min-h-10 items-center justify-center border border-border-strong bg-surface px-4 text-xs font-medium uppercase tracking-[0.12em] text-ink hover:border-ink"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={!agreed}
                      className={`inline-flex min-h-10 items-center justify-center gap-2 border px-5 text-xs font-medium uppercase tracking-[0.14em] transition-colors ${
                        agreed
                          ? "border-ink bg-ink text-bg-primary hover:border-gold hover:bg-gold hover:text-ink"
                          : "cursor-not-allowed border-border-subtle bg-bg-secondary text-muted opacity-70"
                      }`}
                    >
                      <MessageCircle className="h-4 w-4" aria-hidden="true" />
                      Continue to WhatsApp
                    </button>
                  </div>
                </form>
              </div>
            </div>,
            document.body
          )
        : null}
    </>
  );
}
