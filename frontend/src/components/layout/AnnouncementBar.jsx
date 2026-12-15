"use client";

import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

export default function AnnouncementBar({ announcements = [] }) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (announcements.length <= 1) return undefined;
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mediaQuery.matches) return undefined;

    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % announcements.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [announcements.length]);

  if (!announcements.length) return null;

  const prevSlide = () => {
    setIndex((prev) => (prev - 1 + announcements.length) % announcements.length);
  };

  const nextSlide = () => {
    setIndex((prev) => (prev + 1) % announcements.length);
  };

  return (
    <div
      className="border-b border-border-subtle bg-bg-secondary text-ink"
      role="region"
      aria-label="Store announcements"
    >
      <div className="mx-auto flex h-9 max-w-[1440px] items-center justify-between px-4 sm:px-6 lg:px-12">
        {announcements.length > 1 ? (
          <button
            type="button"
            onClick={prevSlide}
            aria-label="Previous announcement"
            className="flex h-7 w-7 shrink-0 items-center justify-center text-muted transition-colors hover:text-ink"
          >
            <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        ) : (
          <span className="w-7 shrink-0" aria-hidden="true" />
        )}

        <p className="truncate px-2 text-center text-[11px] font-medium tracking-[0.12em] uppercase sm:text-xs">
          {announcements[index]}
        </p>

        {announcements.length > 1 ? (
          <button
            type="button"
            onClick={nextSlide}
            aria-label="Next announcement"
            className="flex h-7 w-7 shrink-0 items-center justify-center text-muted transition-colors hover:text-ink"
          >
            <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        ) : (
          <span className="w-7 shrink-0" aria-hidden="true" />
        )}
      </div>
    </div>
  );
}
