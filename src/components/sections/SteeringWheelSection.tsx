"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { AnimatePresence, motion } from "framer-motion";
import { Cpu, DollarSign, Sliders } from "lucide-react";
import { STEERING_WHEEL_DATA, formatUsd } from "@/lib/data";
import { useScrollContext } from "@/components/layout/ScrollProvider";
import { useTeamTheme } from "@/components/layout/TeamThemeContext";
import { useViewportActive } from "@/hooks/useViewportActive";
import { LazyCanvasShell } from "@/components/three/LazyCanvasShell";

gsap.registerPlugin(ScrollTrigger);

const SteeringWheelCanvas = dynamic(
  () =>
    import("@/components/three/SteeringWheelCanvas").then(
      (mod) => mod.SteeringWheelCanvas
    ),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full w-full items-center justify-center">
        <div className="h-9 w-9 animate-spin rounded-full border-2 border-white/10 border-t-[var(--accent-f1)]" />
      </div>
    ),
  }
);

export function SteeringWheelSection({
  embedded = false,
}: {
  embedded?: boolean;
}) {
  const sectionRef = useRef<HTMLElement>(null);
  const triggerRef = useRef<ScrollTrigger | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const isViewportActive = useViewportActive(sectionRef);
  const { prefersReducedMotion, setActiveSectionId, scrollToY } =
    useScrollContext();
  const { selectedTeam, openPageView } = useTeamTheme();

  const controls = STEERING_WHEEL_DATA.controls;
  const activeControl = controls[activeIndex] ?? controls[0];

  const hotspots = useMemo(
    () =>
      controls.map((c) => ({
        id: c.id,
        index: c.index,
        label: c.shortLabel,
        position: c.position,
      })),
    [controls]
  );

  useEffect(() => {
    if (embedded) return;
    const el = sectionRef.current;
    if (!el) return;

    const ctx = gsap.context(() => {
      const st = ScrollTrigger.create({
        trigger: el,
        start: "top top",
        end: prefersReducedMotion ? "bottom top" : `+=${controls.length * 19}%`,
        pin: !prefersReducedMotion,
        scrub: !prefersReducedMotion,
        onEnter: () => setActiveSectionId("steering-wheel"),
        onEnterBack: () => setActiveSectionId("steering-wheel"),
        onUpdate: (self) => {
          if (!prefersReducedMotion) {
            const idx = Math.min(
              controls.length - 1,
              Math.floor(self.progress * controls.length)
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
  }, [controls.length, embedded, prefersReducedMotion, setActiveSectionId]);

  const handleSelectById = useCallback(
    (id: string) => {
      const idx = controls.findIndex((c) => c.id === id);
      if (idx === -1) return;
      if (embedded || prefersReducedMotion || !triggerRef.current) {
        setActiveIndex(idx);
        return;
      }
      const st = triggerRef.current;
      const targetProgress = (idx + 0.35) / controls.length;
      scrollToY(st.start + (st.end - st.start) * targetProgress);
    },
    [controls, embedded, prefersReducedMotion, scrollToY]
  );

  return (
    <div className="relative">
      <section
        id="steering-wheel"
        ref={sectionRef}
        aria-label="Steering wheel deep dive"
        className="relative flex min-h-screen w-full flex-col justify-between overflow-hidden border-t border-white/10 bg-[#050505] pt-20 pb-6"
      >
      <div
        aria-hidden="true"
        className="telemetry-grid pointer-events-none absolute inset-0 opacity-25"
      />

      <div className="relative z-20 mx-auto w-full max-w-7xl px-4 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span
              className="font-mono text-[11px] uppercase tracking-[0.2em]"
              style={{ color: selectedTeam.accentColor }}
            >
              Cockpit Command Center
            </span>
            <h2 className="mt-1 font-display text-2xl font-bold tracking-tight text-white sm:text-4xl">
              Steering Wheel Deep Dive
            </h2>
          </div>
          <div className="flex items-center gap-2">
            <span className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 font-mono text-xs text-zinc-300">
              Control{" "}
              <strong className="text-white">
                {String(activeControl.index).padStart(2, "0")}
              </strong>{" "}
              / {controls.length}
            </span>
            <button
              type="button"
              onClick={() => openPageView("tires")}
              className="rounded-full border border-white/15 bg-white/[0.04] px-3 py-1 font-mono text-[10px] uppercase tracking-wider text-zinc-300 transition hover:border-white/35 hover:text-white"
            >
              Next: Tires →
            </button>
          </div>
        </div>
      </div>

      <div className="relative z-20 mx-auto my-auto grid w-full max-w-7xl flex-1 grid-cols-1 items-center gap-6 px-4 py-3 sm:px-6 lg:grid-cols-12">
        <div className="relative h-[38vh] min-h-[280px] w-full overflow-hidden rounded-3xl border border-white/10 bg-[#070709] lg:col-span-6 lg:h-[62vh] lg:min-h-[440px]">
          <LazyCanvasShell fallbackLabel="3D Steering Wheel preview requires WebGL.">
            <SteeringWheelCanvas
              hotspots={hotspots}
              activeControlId={activeControl.id}
              accentColor={selectedTeam.accentColor}
              onSelectControl={handleSelectById}
              reducedMotion={prefersReducedMotion}
              isActive={embedded || isViewportActive}
            />
          </LazyCanvasShell>

          <div className="pointer-events-none absolute left-4 top-4 rounded-full border border-white/10 bg-black/70 px-3 py-1 font-mono text-[10px] uppercase tracking-wider text-zinc-200 backdrop-blur-md">
            RB22 Carbon Wheel · Click Numbered Pins 01–13 or Drag to Orbit
          </div>

          <div
            className="pointer-events-none absolute bottom-4 left-4 rounded-2xl border bg-black/75 px-3.5 py-2 backdrop-blur-md"
            style={{ borderColor: `${selectedTeam.accentColor}55` }}
          >
            <p
              className="font-mono text-[10px] uppercase tracking-wider"
              style={{ color: selectedTeam.accentColor }}
            >
              Estimated Wheel Cost
            </p>
            <p className="font-mono text-sm font-semibold text-white">
              {STEERING_WHEEL_DATA.totalCostEstimateLabel}
            </p>
          </div>
        </div>

        <div className="space-y-4 lg:col-span-6">
          <div className="glass-card rounded-3xl p-5 sm:p-6">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeControl.id}
                initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReducedMotion ? undefined : { opacity: 0, y: -8 }}
                transition={{ duration: 0.22 }}
                className="space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span
                    className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.18em]"
                    style={{ color: selectedTeam.accentColor }}
                  >
                    <Sliders className="h-3.5 w-3.5" />
                    {activeControl.category}
                  </span>
                  <span className="font-mono text-xs text-zinc-400">
                    #{String(activeControl.index).padStart(2, "0")}
                  </span>
                </div>

                <h3 className="font-display text-2xl font-bold text-white sm:text-3xl">
                  {activeControl.name}
                </h3>

                <p className="text-xs leading-relaxed text-zinc-300 sm:text-sm">
                  {activeControl.description}
                </p>

                <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-3.5">
                  <p className="font-mono text-[10px] uppercase tracking-wider text-zinc-400">
                    In-Race Deployment
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-zinc-200 sm:text-sm">
                    {activeControl.raceUse}
                  </p>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          <div className="glass-card rounded-3xl p-5">
            <div className="mb-3 flex items-center justify-between">
              <span className="flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-zinc-300">
                <DollarSign
                  className="h-3.5 w-3.5"
                  style={{ color: selectedTeam.accentColor }}
                />
                Steering Wheel Sub-Assembly Estimates
              </span>
              <span className="font-mono text-xs font-semibold text-white">
                ~{formatUsd(STEERING_WHEEL_DATA.totalCostUsd)} avg
              </span>
            </div>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {STEERING_WHEEL_DATA.costBreakdown.map((item) => (
                <div
                  key={item.item}
                  className="rounded-2xl border border-white/[0.07] bg-white/[0.02] p-2.5"
                >
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="truncate font-medium text-zinc-200">
                      {item.item}
                    </span>
                    <span
                      className="shrink-0 font-mono"
                      style={{ color: selectedTeam.accentColor }}
                    >
                      {formatUsd(item.estimatedUsd)}
                    </span>
                  </div>
                  <p className="mt-0.5 text-[10px] text-zinc-500">
                    {item.note}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="relative z-20 mx-auto w-full max-w-7xl px-4 sm:px-6">
        <div className="glass-pill flex items-center gap-1.5 overflow-x-auto rounded-2xl p-2 no-scrollbar">
          {controls.map((ctrl, idx) => {
            const active = idx === activeIndex;
            return (
              <button
                key={ctrl.id}
                type="button"
                onClick={() => handleSelectById(ctrl.id)}
                style={
                  active ? { backgroundColor: selectedTeam.accentColor } : undefined
                }
                className={`shrink-0 rounded-xl px-3 py-1.5 font-mono text-[11px] transition ${
                  active
                    ? "font-semibold text-white"
                    : "bg-white/[0.03] text-zinc-400 hover:bg-white/[0.08] hover:text-white"
                }`}
              >
                {String(ctrl.index).padStart(2, "0")} {ctrl.shortLabel}
              </button>
            );
          })}
        </div>
        <p className="mt-1.5 flex items-center justify-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-zinc-500">
          <Cpu className="h-3 w-3" style={{ color: selectedTeam.accentColor }} />
          Scroll or hover/click glowing markers to highlight each control
        </p>
      </div>
      </section>
    </div>
  );
}
