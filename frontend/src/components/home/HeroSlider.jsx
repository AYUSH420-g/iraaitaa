"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import OptimizedImage from "@/components/ui/OptimizedImage";
import { ROUTES } from "@/config/routes";
import { isCloudinaryUrl, optimizeCloudinaryUrl } from "@/utils/imageUrl";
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
  const didSwipeRef = useRef(false);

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
    didSwipeRef.current = false;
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

    didSwipeRef.current = true;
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

  function handleSlideClick(event) {
    if (didSwipeRef.current) {
      event.preventDefault();
      didSwipeRef.current = false;
    }
  }

  const activeSlide = trackIndex % slides.length;

  return (
    <div
      className="absolute inset-0 overflow-hidden bg-bg-secondary"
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
          const alt = slide.altText || DEFAULT_HERO_IMAGES[baseIdx].altText;
          const backdropUrl = isCloudinaryUrl(src)
            ? optimizeCloudinaryUrl(src, { width: 64, quality: 20 })
            : src;

          return (
            <Link
              key={`${idx}-${slide.imageUrl}`}
              href={ROUTES.COLLECTIONS}
              onClick={handleSlideClick}
              aria-label={`${alt} — Explore collections`}
              className="relative block h-full w-full shrink-0 overflow-hidden"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={backdropUrl}
                alt=""
                aria-hidden="true"
                crossOrigin={isCloudinaryUrl(backdropUrl) ? "anonymous" : undefined}
                fetchPriority="low"
                decoding="async"
                className="pointer-events-none absolute inset-0 h-full w-full scale-110 object-cover object-center opacity-35 blur-2xl"
              />
              <OptimizedImage
                src={src}
                alt={alt}
                fill
                priority={idx === 0}
                fetchPriority={idx === 0 ? "high" : undefined}
                sizes="100vw"
                onError={() =>
                  setFailedUrls((prev) =>
                    prev[slide.imageUrl]
                      ? prev
                      : { ...prev, [slide.imageUrl]: true }
                  )
                }
                className="object-contain object-center"
              />
            </Link>
          );
        })}
      </div>

      {/* Slide Indicator Dots */}
      <div
        className="absolute bottom-2.5 left-1/2 z-20 flex -translate-x-1/2 items-center gap-1 rounded-full bg-ink/35 px-2 py-0.5 backdrop-blur-xs sm:bottom-4"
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
              className="flex min-h-6 min-w-6 items-center justify-center rounded-full p-1"
            >
              <span
                className={`block h-2 rounded-full transition-all duration-300 ${
                  isCurrent
                    ? "w-6 bg-surface"
                    : "w-2 bg-surface/60 hover:bg-surface/85"
                }`}
              />
            </button>
          );
        })}
      </div>
    </div>
  );
}
