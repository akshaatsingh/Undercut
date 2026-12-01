"use client";

import { useScrollContext } from "@/components/layout/ScrollProvider";

export function ScrollProgressBar() {
  const { registerProgressBar } = useScrollContext();

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed left-0 right-0 top-0 z-[70] h-[2.5px] bg-white/[0.06]"
    >
      <div
        ref={registerProgressBar}
        className="h-full origin-left transition-colors duration-300"
        style={{
          transform: "scaleX(0)",
          backgroundColor: "var(--accent-f1)",
          boxShadow: "0 0 12px var(--accent-f1-glow)",
        }}
      />
    </div>
  );
}
