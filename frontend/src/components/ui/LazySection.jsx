"use client";

import { useEffect, useRef, useState } from "react";
import Container from "@/components/ui/Container";
import Skeleton from "@/components/ui/Skeleton";

function DefaultSectionFallback({ minHeightClass }) {
  return (
    <section className="py-10 sm:py-16" aria-hidden="true">
      <Container>
        <Skeleton className={`w-full ${minHeightClass}`} />
      </Container>
    </section>
  );
}

export default function LazySection({
  children,
  minHeightClass = "h-56 sm:h-72",
  rootMargin = "250px 0px",
  fallback = null,
}) {
  const containerRef = useRef(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    if (isVisible) return undefined;
    const node = containerRef.current;
    if (!node || typeof IntersectionObserver === "undefined") {
      const timer = window.setTimeout(() => setIsVisible(true), 0);
      return () => window.clearTimeout(timer);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [isVisible, rootMargin]);

  return (
    <div ref={containerRef}>
      {isVisible
        ? children
        : fallback || <DefaultSectionFallback minHeightClass={minHeightClass} />}
    </div>
  );
}
