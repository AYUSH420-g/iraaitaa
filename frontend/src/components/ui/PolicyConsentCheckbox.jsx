"use client";

import Link from "next/link";
import { ROUTES } from "@/config/routes";
import { EXTERNAL_LINK_PROPS } from "@/utils/sanitize";

/**
 * Shared checkbox for confirming agreement to Terms & Conditions and Privacy Policy
 * before sending a WhatsApp enquiry.
 */
export default function PolicyConsentCheckbox({
  id = "whatsapp-policy-consent",
  checked,
  onChange,
  error,
}) {
  return (
    <div>
      <label
        htmlFor={id}
        className="flex cursor-pointer items-start gap-2.5 text-left text-xs leading-relaxed text-ink"
      >
        <input
          id={id}
          type="checkbox"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
          aria-invalid={Boolean(error)}
          className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer accent-ink"
        />
        <span>
          I agree to the{" "}
          <Link
            href={ROUTES.TERMS}
            {...EXTERNAL_LINK_PROPS}
            onClick={(e) => e.stopPropagation()}
            className="font-medium underline underline-offset-4 hover:text-gold-text"
          >
            Terms &amp; Conditions
          </Link>{" "}
          and{" "}
          <Link
            href={ROUTES.PRIVACY_POLICY}
            {...EXTERNAL_LINK_PROPS}
            onClick={(e) => e.stopPropagation()}
            className="font-medium underline underline-offset-4 hover:text-gold-text"
          >
            Privacy Policy
          </Link>
          .
        </span>
      </label>
      {error ? (
        <p className="mt-1.5 text-xs text-error" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}
