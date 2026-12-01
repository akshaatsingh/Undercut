"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

interface ScrollContextValue {
  activeSectionId: string;
  setActiveSectionId: (id: string) => void;
  prefersReducedMotion: boolean;
  scrollToSection: (id: string) => void;
  scrollToY: (y: number, immediate?: boolean) => void;
  registerProgressBar: (el: HTMLDivElement | null) => void;
}

const ScrollContext = createContext<ScrollContextValue>({
  activeSectionId: "hero",
  setActiveSectionId: () => {},
  prefersReducedMotion: false,
  scrollToSection: () => {},
  scrollToY: () => {},
  registerProgressBar: () => {},
});

export function useScrollContext() {
  return useContext(ScrollContext);
}

export function ScrollProvider({ children }: { children: React.ReactNode }) {
  const progressBarElRef = useRef<HTMLDivElement | null>(null);
  const [activeSectionId, setActiveSectionId] = useState("hero");
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  const registerProgressBar = useCallback((el: HTMLDivElement | null) => {
    progressBarElRef.current = el;
  }, []);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updatePreference = () => setPrefersReducedMotion(mediaQuery.matches);
    updatePreference();
    mediaQuery.addEventListener("change", updatePreference);
    return () => mediaQuery.removeEventListener("change", updatePreference);
  }, []);

  useEffect(() => {
    const updateProgressDom = () => {
      const el = progressBarElRef.current;
      if (!el) return;
      const maxScroll =
        document.documentElement.scrollHeight - window.innerHeight;
      const p =
        maxScroll > 0
          ? Math.min(1, Math.max(0, window.scrollY / maxScroll))
          : 0;
      el.style.transform = `scaleX(${p})`;
    };

    window.addEventListener("scroll", updateProgressDom, { passive: true });
    updateProgressDom();

    const refreshTimer = window.setTimeout(() => {
      ScrollTrigger.refresh();
    }, 150);

    return () => {
      window.clearTimeout(refreshTimer);
      window.removeEventListener("scroll", updateProgressDom);
    };
  }, []);

  const scrollToSection = useCallback(
    (id: string) => {
      const target = document.getElementById(id);
      if (!target) return;
      target.scrollIntoView({
        behavior: prefersReducedMotion ? "auto" : "smooth",
      });
    },
    [prefersReducedMotion]
  );

  const scrollToY = useCallback(
    (y: number, immediate = false) => {
      window.scrollTo({
        top: y,
        behavior: immediate || prefersReducedMotion ? "auto" : "smooth",
      });
    },
    [prefersReducedMotion]
  );

  const value = useMemo(
    () => ({
      activeSectionId,
      setActiveSectionId,
      prefersReducedMotion,
      scrollToSection,
      scrollToY,
      registerProgressBar,
    }),
    [
      activeSectionId,
      prefersReducedMotion,
      scrollToSection,
      scrollToY,
      registerProgressBar,
    ]
  );

  return (
    <ScrollContext.Provider value={value}>{children}</ScrollContext.Provider>
  );
}
