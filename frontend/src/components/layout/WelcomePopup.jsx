"use client";

import { useCallback, useEffect, useState } from "react";
import { X } from "lucide-react";
import { isCloudinaryUrl, optimizeCloudinaryUrl } from "@/utils/imageUrl";

const STORAGE_KEY = "iraaitaa_welcome_popup_seen";

function getPopupToken(popup) {
  if (!popup?.isEnabled || !popup?.imageUrl) return "";
  return `${popup.imageUrl}::${popup.updatedAt || ""}`;
}

function hasSeenPopup(token) {
  if (!token) return true;
  try {
    return (window.localStorage.getItem(STORAGE_KEY) || "") === token;
  } catch {
    return false;
  }
}

export default function WelcomePopup({ initialPopup = null }) {
  const [popup, setPopup] = useState(null);
  const [isOpen, setIsOpen] = useState(false);

  const handleDismiss = useCallback(() => {
    setIsOpen(false);
    const token = getPopupToken(popup);
    if (!token) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, token);
    } catch {
      // Ignore storage failures in private browsing
    }
  }, [popup]);

  // If image fails to load, hide temporarily without marking it permanently seen
  const handleImageError = useCallback(() => {
    setIsOpen(false);
  }, []);

  useEffect(() => {
    let active = true;

    async function loadAndSyncPopup() {
      const initialToken = getPopupToken(initialPopup);
      if (initialToken && !hasSeenPopup(initialToken)) {
        await Promise.resolve();
        if (!active) return;
        setPopup(initialPopup);
        setIsOpen(true);
      }

      try {
        const res = await fetch("/api/site-settings", {
          method: "GET",
          cache: "no-store",
        });
        if (!res.ok) return;
        const payload = await res.json();
        const remotePopup = payload?.data?.welcomePopup;
        if (!active) return;

        const remoteToken = getPopupToken(remotePopup);
        if (!remoteToken || hasSeenPopup(remoteToken)) {
          return;
        }

        setPopup(remotePopup);
        setIsOpen(true);
      } catch {
        // Ignore network errors cleanly; initialPopup fallback remains intact
      }
    }

    loadAndSyncPopup();
    return () => {
      active = false;
    };
  }, [initialPopup]);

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

  if (!isOpen || !popup?.imageUrl) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Welcome promotion"
      onClick={handleDismiss}
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative inline-block max-h-[85vh] max-w-[92vw] overflow-hidden bg-white shadow-2xl sm:max-w-lg"
      >
        <button
          type="button"
          onClick={handleDismiss}
          aria-label="Close popup"
          className="absolute top-2 right-2 z-10 flex h-10 w-10 items-center justify-center rounded-full border border-gray-300 bg-white text-gray-900 shadow-lg transition-colors hover:bg-gray-100 sm:top-2.5 sm:right-2.5"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>

        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={optimizeCloudinaryUrl(popup.imageUrl, { width: 960 })}
          alt="Welcome to Iraaitaa"
          crossOrigin={isCloudinaryUrl(popup.imageUrl) ? "anonymous" : undefined}
          onError={handleImageError}
          className="block max-h-[85vh] w-auto max-w-full object-contain"
        />
      </div>
    </div>
  );
}
