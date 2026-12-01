"use client";

import { useEffect, useState, type RefObject } from "react";

/**
 * Tracks whether a section is within or near the viewport so WebGL Canvases
 * pause rendering (`frameloop="never"`) when offscreen, eliminating scroll lag.
 */
export function useViewportActive(
  ref: RefObject<Element | null>,
  rootMargin = "20px 0px"
): boolean {
  const [isActive, setIsActive] = useState(true);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) {
          setIsActive(entry.isIntersecting);
        }
      },
      { rootMargin }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [ref, rootMargin]);

  return isActive;
}
