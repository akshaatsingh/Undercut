"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useScrollContext } from "@/components/layout/ScrollProvider";

function subscribeFinePointer(callback: () => void) {
  const mq = window.matchMedia("(hover: hover) and (pointer: fine)");
  mq.addEventListener("change", callback);
  return () => mq.removeEventListener("change", callback);
}

function getFinePointerSnapshot() {
  return window.matchMedia("(hover: hover) and (pointer: fine)").matches;
}

function getServerSnapshot() {
  return false;
}

export function CustomCursor() {
  const { prefersReducedMotion } = useScrollContext();
  const isFinePointer = useSyncExternalStore(
    subscribeFinePointer,
    getFinePointerSnapshot,
    getServerSnapshot
  );
  const enabled = isFinePointer && !prefersReducedMotion;

  const ringRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);
  const [isHoveringInteractive, setIsHoveringInteractive] = useState(false);

  useEffect(() => {
    if (!enabled) return;

    document.body.classList.add("has-custom-cursor");

    let mouseX = -100;
    let mouseY = -100;
    let ringX = -100;
    let ringY = -100;
    let rafId = 0;

    const onMouseMove = (e: MouseEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;

      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0)`;
      }

      const target = e.target as HTMLElement | null;
      const interactive = Boolean(
        target?.closest('a, button, [role="button"], [data-cursor="interactive"]')
      );
      setIsHoveringInteractive(interactive);
    };

    const animate = () => {
      ringX += (mouseX - ringX) * 0.18;
      ringY += (mouseY - ringY) * 0.18;

      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${ringX}px, ${ringY}px, 0)`;
      }
      rafId = window.requestAnimationFrame(animate);
    };

    window.addEventListener("mousemove", onMouseMove, { passive: true });
    rafId = window.requestAnimationFrame(animate);

    return () => {
      window.removeEventListener("mousemove", onMouseMove);
      window.cancelAnimationFrame(rafId);
      document.body.classList.remove("has-custom-cursor");
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[9999]">
      <div
        ref={ringRef}
        className={`-ml-4 -mt-4 fixed left-0 top-0 h-8 w-8 rounded-full border transition-[width,height,margin,border-color,background-color] duration-200 ${
          isHoveringInteractive
            ? "-ml-6 -mt-6 h-12 w-12 border-[var(--accent-f1)] bg-[var(--accent-f1)]/10"
            : "border-white/35 bg-transparent"
        }`}
      />
      <div
        ref={dotRef}
        className={`-ml-1 -mt-1 fixed left-0 top-0 h-2 w-2 rounded-full transition-colors duration-150 ${
          isHoveringInteractive ? "bg-[var(--accent-f1)]" : "bg-white"
        }`}
      />
    </div>
  );
}
