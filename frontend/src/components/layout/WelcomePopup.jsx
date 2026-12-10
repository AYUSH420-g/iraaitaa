"use client";

import { useCallback, useEffect, useState } from "react";
import { X } from "lucide-react";

const STORAGE_KEY = "iraaitaa_welcome_popup_seen";

export default function WelcomePopup() {
  const [imageUrl, setImageUrl] = useState("");
  const [isOpen, setIsOpen] = useState(false);

  const handleDismiss = useCallback(() => {
    setIsOpen(false);
    try {
      if (imageUrl) {
        window.localStorage.setItem(STORAGE_KEY, imageUrl);
      }
    } catch {
      // Ignore storage failures in private browsing
    }
  }, [imageUrl]);

  useEffect(() => {
    let active = true;

    async function loadPopup() {
      try {
        const res = await fetch("/api/site-settings", {
          method: "GET",
          cache: "no-store",
        });
        if (!res.ok) return;
        const payload = await res.json();
        const popup = payload?.data?.welcomePopup;
        if (!active || !popup?.isEnabled || !popup?.imageUrl) return;

        let seenUrl = "";
        try {
          seenUrl = window.localStorage.getItem(STORAGE_KEY) || "";
        } catch {
          seenUrl = "";
        }

        if (seenUrl === popup.imageUrl) return;

        setImageUrl(popup.imageUrl);
        setIsOpen(true);
      } catch {
        // Ignore network errors cleanly
      }
    }

    loadPopup();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!isOpen) return undefined;

    function handleKeyDown(event) {
      if (event.key === "Escape") {
        handleDismiss();
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, handleDismiss]);

  if (!isOpen || !imageUrl) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Welcome promotion"
      onClick={handleDismiss}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative inline-block max-h-[85vh] max-w-[92vw] overflow-hidden bg-white shadow-2xl sm:max-w-lg"
      >
        <button
          type="button"
          onClick={handleDismiss}
          aria-label="Close popup"
          className="absolute top-2.5 right-2.5 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-white/95 text-gray-900 shadow-md transition-colors hover:bg-white"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>

        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={imageUrl}
          alt="Welcome to Iraaitaa"
          onError={handleDismiss}
          className="block max-h-[85vh] w-auto max-w-full object-contain"
        />
      </div>
    </div>
  );
}
