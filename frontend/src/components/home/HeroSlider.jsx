"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import {
  DEFAULT_HERO_IMAGES,
  normalizeHeroImages,
} from "@/config/heroDefaults";

const AUTO_SLIDE_INTERVAL_MS = 2500;
const TRANSITION_DURATION_MS = 700;

export default function HeroSlider({ images }) {
  const slides = normalizeHeroImages(images);
  const trackSlides = [...slides, slides[0]];

  const [trackIndex, setTrackIndex] = useState(0);
  const [transitionEnabled, setTransitionEnabled] = useState(true);
  const [failedUrls, setFailedUrls] = useState({});
  const [resetTick, setResetTick] = useState(0);
  const touchStartX = useRef(null);

  // Automatic left swipe every 2.5 seconds
  useEffect(() => {
    const timer = setInterval(() => {
      setTransitionEnabled(true);
      setTrackIndex((prev) => (prev >= slides.length ? slides.length : prev + 1));
    }, AUTO_SLIDE_INTERVAL_MS);

    return () => clearInterval(timer);
  }, [slides.length, resetTick]);

  // Snap silently from cloned slide (index 3) back to index 0 after transition completes
  useEffect(() => {
    if (trackIndex !== slides.length) return undefined;

    const snapTimer = setTimeout(() => {
      setTransitionEnabled(false);
      setTrackIndex(0);
    }, TRANSITION_DURATION_MS + 30);

    return () => clearTimeout(snapTimer);
  }, [trackIndex, slides.length]);

  // Re-enable CSS transition right after an instant reset to index 0
  useEffect(() => {
    if (transitionEnabled) return undefined;

    const raf = requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        setTransitionEnabled(true);
      });
    });

    return () => cancelAnimationFrame(raf);
  }, [transitionEnabled]);

  function goToSlide(index) {
    setTransitionEnabled(true);
    setTrackIndex(index);
    setResetTick((prev) => prev + 1);
  }

  function handleTouchStart(event) {
    touchStartX.current = event.touches?.[0]?.clientX ?? null;
  }

  function handleTouchEnd(event) {
    if (touchStartX.current === null) return;
    const endX = event.changedTouches?.[0]?.clientX;
    if (typeof endX !== "number") {
      touchStartX.current = null;
      return;
    }

    const deltaX = endX - touchStartX.current;
    touchStartX.current = null;

    if (Math.abs(deltaX) < 40) return;

    if (deltaX < 0) {
      // Swipe left -> next slide
      setTransitionEnabled(true);
      setTrackIndex((prev) => (prev >= slides.length ? 1 : prev + 1));
      setResetTick((prev) => prev + 1);
    } else {
      // Swipe right -> previous slide
      const current = trackIndex % slides.length;
      const prevIndex = (current - 1 + slides.length) % slides.length;
      goToSlide(prevIndex);
    }
  }

  const activeSlide = trackIndex % slides.length;

  return (
    <div
      className="absolute inset-0 overflow-hidden"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      <div
        data-testid="hero-slider-track"
        className={`flex h-full w-full ${
          transitionEnabled
            ? "transition-transform duration-700 ease-in-out"
            : "transition-none"
        }`}
        style={{ transform: `translateX(-${trackIndex * 100}%)` }}
      >
        {trackSlides.map((slide, idx) => {
          const baseIdx = idx % slides.length;
          const fallbackUrl = DEFAULT_HERO_IMAGES[baseIdx].imageUrl;
          const src = failedUrls[slide.imageUrl] ? fallbackUrl : slide.imageUrl;
          const isLocalStatic =
            typeof src === "string" && src.startsWith("/images/");

          return (
            <div
              key={`${idx}-${slide.imageUrl}`}
              className="relative h-full w-full shrink-0"
            >
              <Image
                src={src}
                alt={slide.altText || DEFAULT_HERO_IMAGES[baseIdx].altText}
                fill
                priority={idx === 0}
                unoptimized={!isLocalStatic}
                sizes="100vw"
                onError={() =>
                  setFailedUrls((prev) =>
                    prev[slide.imageUrl]
                      ? prev
                      : { ...prev, [slide.imageUrl]: true }
                  )
                }
                className="object-cover object-center"
              />
            </div>
          );
        })}
      </div>

      {/* Gradient Scrim for text legibility */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-r from-ink/75 via-ink/40 to-transparent"
      />

      {/* Slide Indicator Dots */}
      <div
        className="absolute bottom-4 left-1/2 z-20 flex -translate-x-1/2 items-center gap-2 sm:bottom-6"
        role="tablist"
        aria-label="Homepage hero slides"
      >
        {slides.map((_, idx) => {
          const isCurrent = activeSlide === idx;
          return (
            <button
              key={idx}
              type="button"
              role="tab"
              aria-selected={isCurrent}
              aria-label={`Show banner slide ${idx + 1}`}
              onClick={() => goToSlide(idx)}
              className={`h-2 rounded-full transition-all duration-300 ${
                isCurrent
                  ? "w-7 bg-surface"
                  : "w-2 bg-surface/50 hover:bg-surface/80"
              }`}
            />
          );
        })}
      </div>
    </div>
  );
}
