"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { AnimatePresence, motion } from "framer-motion";
import {
  ChevronLeft,
  ChevronRight,
  Cpu,
  DollarSign,
  Eye,
  Layers,
  Scale,
  Zap,
} from "lucide-react";
import { CAR_PARTS, TEAMS_DATA, formatUsd } from "@/lib/data";
import { useScrollContext } from "@/components/layout/ScrollProvider";
import { useTeamTheme } from "@/components/layout/TeamThemeContext";
import { useViewportActive } from "@/hooks/useViewportActive";
import { LazyCanvasShell } from "@/components/three/LazyCanvasShell";

gsap.registerPlugin(ScrollTrigger);

const AnatomyCarCanvas = dynamic(
  () =>
    import("@/components/three/AnatomyCarCanvas").then(
      (mod) => mod.AnatomyCarCanvas
    ),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full w-full items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="h-10 w-10 animate-spin rounded-full border-2 border-white/10 border-t-[var(--accent-f1)]" />
          <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-zinc-500">
            Loading Anatomy Stage
          </span>
        </div>
      </div>
    ),
  }
);

export function CarAnatomySection() {
  const sectionRef = useRef<HTMLElement>(null);
  const triggerRef = useRef<ScrollTrigger | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [chapterProgress, setChapterProgress] = useState(0);
  const isViewportActive = useViewportActive(sectionRef);
  const { prefersReducedMotion, setActiveSectionId, scrollToSection, scrollToY } =
    useScrollContext();
  const { selectedTeam, selectedTeamId, setSelectedTeamId } = useTeamTheme();

  const activePart = CAR_PARTS[activeIndex] ?? CAR_PARTS[0];

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const ctx = gsap.context(() => {
      const st = ScrollTrigger.create({
        trigger: el,
        start: "top top",
        end: prefersReducedMotion ? "bottom top" : `+=${CAR_PARTS.length * 22}%`,
        pin: !prefersReducedMotion,
        scrub: !prefersReducedMotion,
        onEnter: () => setActiveSectionId("car-anatomy"),
        onEnterBack: () => setActiveSectionId("car-anatomy"),
        onUpdate: (self) => {
          setChapterProgress(self.progress);
          if (!prefersReducedMotion) {
            const idx = Math.min(
              CAR_PARTS.length - 1,
              Math.floor(self.progress * CAR_PARTS.length)
            );
            setActiveIndex(idx);
          }
        },
      });
      triggerRef.current = st;
    }, sectionRef);

    return () => {
      triggerRef.current = null;
      ctx.revert();
    };
  }, [prefersReducedMotion, setActiveSectionId]);

  const selectPart = useCallback(
    (index: number) => {
      const clamped = Math.max(0, Math.min(CAR_PARTS.length - 1, index));
      if (prefersReducedMotion || !triggerRef.current) {
        setActiveIndex(clamped);
        setChapterProgress((clamped + 1) / CAR_PARTS.length);
        return;
      }

      const st = triggerRef.current;
      const targetProgress = (clamped + 0.35) / CAR_PARTS.length;
      const scrollY = st.start + (st.end - st.start) * targetProgress;
      scrollToY(scrollY);
    },
    [prefersReducedMotion, scrollToY]
  );

  return (
    <div className="relative">
      <section
        id="car-anatomy"
        ref={sectionRef}
        aria-label="Anatomy of an F1 Car"
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") selectPart(activeIndex + 1);
          if (e.key === "ArrowLeft") selectPart(activeIndex - 1);
        }}
        className="relative flex min-h-screen w-full flex-col justify-between overflow-hidden border-t border-white/10 bg-[#050505] pt-20 pb-6"
      >
      <div
        aria-hidden="true"
        className="telemetry-grid pointer-events-none absolute inset-0 opacity-25"
      />

      {/* Top Chapter Header & Team Selector */}
      <div className="relative z-20 mx-auto w-full max-w-7xl px-4 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <span
              className="rounded-full border px-3 py-1 font-mono text-[11px] uppercase tracking-[0.2em]"
              style={{
                borderColor: `${selectedTeam.accentColor}66`,
                backgroundColor: `${selectedTeam.accentColor}22`,
                color: selectedTeam.accentColor,
              }}
            >
              Exploded 3D Anatomy
            </span>
            <h2 className="font-display text-lg font-bold tracking-tight text-white sm:text-2xl">
              {selectedTeam.name} Chassis Dissection
            </h2>
          </div>

          <div className="flex items-center gap-2.5">
            <label htmlFor="anatomy-team-select" className="sr-only">
              Select 3D Car Livery
            </label>
            <select
              id="anatomy-team-select"
              value={selectedTeamId}
              onChange={(e) => setSelectedTeamId(e.target.value)}
              className="rounded-full border border-white/15 bg-[#0d0d11] px-3 py-1 font-mono text-[11px] text-white focus:outline-none"
            >
              {TEAMS_DATA.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name} Car
                </option>
              ))}
            </select>

            {activePart.xrayShell && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-400/30 bg-sky-500/10 px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-sky-300">
                <Eye className="h-3 w-3" />
                X-Ray Cutaway
              </span>
            )}
            <span className="font-mono text-xs text-zinc-400">
              <strong className="text-white">
                {String(activePart.index).padStart(2, "0")}
              </strong>{" "}
              / {CAR_PARTS.length}
            </span>
            <button
              type="button"
              onClick={() => scrollToSection("cost-breakdown")}
              className="rounded-full border border-white/15 bg-white/[0.04] px-3 py-1 font-mono text-[10px] uppercase tracking-wider text-zinc-300 transition hover:border-white/35 hover:text-white"
            >
              Skip ↓
            </button>
          </div>
        </div>

        <div className="mt-3 h-[2px] w-full overflow-hidden rounded-full bg-white/10">
          <div
            className="h-full transition-all duration-150"
            style={{
              backgroundColor: selectedTeam.accentColor,
              width: `${Math.max(
                ((activeIndex + 1) / CAR_PARTS.length) * 100,
                chapterProgress * 100
              )}%`,
            }}
          />
        </div>
      </div>

      {/* Main Split Stage */}
      <div className="relative z-20 mx-auto my-auto grid w-full max-w-7xl flex-1 grid-cols-1 items-center gap-4 px-4 py-3 sm:px-6 lg:grid-cols-12 lg:gap-6">
        <div className="relative h-[36vh] min-h-[260px] w-full overflow-hidden rounded-3xl border border-white/10 bg-[#08080b] lg:col-span-7 lg:h-[64vh] lg:min-h-[460px]">
          <LazyCanvasShell fallbackLabel="Interactive 3D F1 Anatomy requires WebGL.">
            <AnatomyCarCanvas
              activePart={activePart}
              team={selectedTeam}
              reducedMotion={prefersReducedMotion}
              isActive={isViewportActive}
            />
          </LazyCanvasShell>

          <div className="pointer-events-none absolute left-4 top-4 flex items-center gap-2 rounded-full border border-white/10 bg-black/65 px-3 py-1 backdrop-blur-md">
            <span
              className="h-2 w-2 animate-pulse rounded-full"
              style={{ backgroundColor: selectedTeam.accentColor }}
            />
            <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-zinc-300">
              Lifted &amp; Highlighted · {activePart.name}
            </span>
          </div>

          <div className="pointer-events-none absolute bottom-4 left-4 rounded-2xl border border-white/10 bg-black/75 px-3.5 py-2 backdrop-blur-md">
            <p className="font-mono text-[10px] uppercase tracking-wider text-zinc-400">
              {activePart.telemetryStat.label}
            </p>
            <p className="font-display text-sm font-semibold text-white sm:text-base">
              {activePart.telemetryStat.value}
            </p>
          </div>
        </div>

        {/* Spec Panel */}
        <div className="lg:col-span-5">
          <div className="glass-card rounded-3xl p-5 sm:p-6">
            <AnimatePresence mode="wait">
              <motion.div
                key={activePart.id}
                initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReducedMotion ? undefined : { opacity: 0, y: -8 }}
                transition={{ duration: 0.24, ease: "easeOut" }}
                className="space-y-4"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="font-mono text-[11px] uppercase tracking-[0.18em]"
                      style={{ color: selectedTeam.accentColor }}
                    >
                      {activePart.category}
                    </span>
                    <span className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-0.5 font-mono text-[10px] text-zinc-400">
                      #{String(activePart.index).padStart(2, "0")}
                    </span>
                  </div>
                  <h3 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
                    {activePart.name}
                  </h3>
                  <p className="text-xs font-medium text-zinc-400 sm:text-sm">
                    {activePart.subtitle}
                  </p>
                </div>

                <div className="space-y-2.5 border-t border-white/10 pt-3.5 text-xs leading-relaxed text-zinc-300 sm:text-[13px]">
                  <p>
                    <span className="font-semibold text-white">
                      What it does:{" "}
                    </span>
                    {activePart.purpose}
                  </p>
                  <p>
                    <span className="font-semibold text-white">
                      How it works:{" "}
                    </span>
                    {activePart.howItWorks}
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-2.5 border-t border-white/10 pt-3.5 sm:grid-cols-2">
                  <div className="rounded-2xl border border-white/[0.07] bg-white/[0.025] p-3">
                    <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-zinc-400">
                      <Layers
                        className="h-3 w-3"
                        style={{ color: selectedTeam.accentColor }}
                      />
                      Materials
                    </div>
                    <p className="mt-1 text-xs leading-snug text-zinc-200">
                      {activePart.materials}
                    </p>
                  </div>

                  <div className="rounded-2xl border border-white/[0.07] bg-white/[0.025] p-3">
                    <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-zinc-400">
                      <Scale
                        className="h-3 w-3"
                        style={{ color: selectedTeam.accentColor }}
                      />
                      Weight
                    </div>
                    <p className="mt-1 text-xs leading-snug text-zinc-200">
                      {activePart.weight}
                    </p>
                  </div>

                  <div className="rounded-2xl border border-white/[0.07] bg-white/[0.025] p-3 sm:col-span-2">
                    <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-zinc-400">
                      <Zap
                        className="h-3 w-3"
                        style={{ color: selectedTeam.accentColor }}
                      />
                      Performance Impact
                    </div>
                    <p className="mt-1 text-xs leading-snug text-zinc-200">
                      {activePart.performanceImpact}
                    </p>
                  </div>
                </div>

                <div
                  className="flex items-center justify-between gap-3 rounded-2xl border px-4 py-3"
                  style={{
                    borderColor: `${selectedTeam.accentColor}55`,
                    backgroundColor: `${selectedTeam.accentColor}16`,
                  }}
                >
                  <div>
                    <div
                      className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider"
                      style={{ color: selectedTeam.accentColor }}
                    >
                      <DollarSign className="h-3 w-3" />
                      Approximate Cost (USD)
                    </div>
                    <p className="mt-0.5 text-[11px] text-zinc-300">
                      {activePart.costRangeLabel}
                    </p>
                  </div>
                  <span className="font-mono text-lg font-semibold text-white sm:text-xl">
                    {formatUsd(activePart.estimatedCostUsd)}
                  </span>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* Bottom Part Stepper */}
      <div className="relative z-20 mx-auto w-full max-w-7xl px-4 sm:px-6">
        <div className="glass-pill flex items-center justify-between gap-2 rounded-2xl p-2">
          <button
            type="button"
            onClick={() => selectPart(activeIndex - 1)}
            disabled={activeIndex === 0}
            aria-label="Previous car component"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-white/10 text-zinc-300 transition hover:border-white/30 hover:text-white disabled:opacity-30"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>

          <div
            role="tablist"
            aria-label="F1 Car Components"
            className="flex flex-1 items-center gap-1.5 overflow-x-auto px-1 py-0.5 no-scrollbar"
          >
            {CAR_PARTS.map((part, idx) => {
              const selected = idx === activeIndex;
              return (
                <button
                  key={part.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => selectPart(idx)}
                  style={
                    selected
                      ? { backgroundColor: selectedTeam.accentColor }
                      : undefined
                  }
                  className={`shrink-0 rounded-xl px-2.5 py-1.5 font-mono text-[11px] transition ${
                    selected
                      ? "font-semibold text-white shadow-lg"
                      : "bg-white/[0.03] text-zinc-400 hover:bg-white/[0.08] hover:text-zinc-100"
                  }`}
                >
                  <span className="mr-1 opacity-60">
                    {String(part.index).padStart(2, "0")}
                  </span>
                  {part.name.split(" (")[0]}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => selectPart(activeIndex + 1)}
            disabled={activeIndex === CAR_PARTS.length - 1}
            aria-label="Next car component"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-white/10 text-zinc-300 transition hover:border-white/30 hover:text-white disabled:opacity-30"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>

        <p className="mt-2 flex items-center justify-center gap-1.5 text-center font-mono text-[10px] uppercase tracking-[0.18em] text-zinc-500">
          <Cpu className="h-3 w-3" style={{ color: selectedTeam.accentColor }} />
          Selected component lifts &amp; illuminates while the rest ghosts · Arrow keys supported
        </p>
      </div>
      </section>
    </div>
  );
}
