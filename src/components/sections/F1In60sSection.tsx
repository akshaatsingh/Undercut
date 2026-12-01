"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { AnimatePresence, motion } from "framer-motion";
import { Flag, Gauge, Trophy, Wind, Calendar } from "lucide-react";
import { F1_60S_STEPS } from "@/lib/data";
import { useScrollContext } from "@/components/layout/ScrollProvider";
import type { F1IntroStep } from "@/types/f1";

gsap.registerPlugin(ScrollTrigger);

const POINTS_SCALE = [25, 18, 15, 12, 10, 8, 6, 4, 2, 1];
const TRACK_FLAGS = [
  { name: "Green", color: "#10B981", meaning: "Track clear, racing speed" },
  { name: "Yellow", color: "#FACC15", meaning: "Hazard ahead, no overtaking" },
  { name: "Red", color: "#E10600", meaning: "Session halted immediately" },
  { name: "Blue", color: "#3B82F6", meaning: "Faster lapping car behind" },
  { name: "Black/Orange", color: "#F97316", meaning: "Mechanical fault, pit now" },
  { name: "Checkered", color: "#FFFFFF", meaning: "End of session or race" },
];

function StepVisual({ step }: { step: F1IntroStep }) {
  if (step.visualType === "overview") {
    return (
      <div className="grid grid-cols-2 gap-3">
        {[
          { k: "Constructors", v: "10 Teams · 20 Cars", icon: Trophy },
          { k: "Calendar", v: "24 Global Grands Prix", icon: Calendar },
          { k: "Race Distance", v: "~305 km (~90 min)", icon: Gauge },
          { k: "Aero Load", v: "Up to 6G Lateral", icon: Wind },
        ].map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.k}
              className="rounded-2xl border border-white/10 bg-white/[0.03] p-4"
            >
              <Icon className="h-4 w-4 text-[var(--accent-f1)]" />
              <p className="mt-3 font-mono text-[10px] uppercase tracking-wider text-zinc-400">
                {card.k}
              </p>
              <p className="mt-1 font-display text-base font-semibold text-white">
                {card.v}
              </p>
            </div>
          );
        })}
      </div>
    );
  }

  if (step.visualType === "weekend") {
    return (
      <div className="space-y-3">
        {[
          { day: "FRI", session: "Free Practice 1 & 2", detail: "Aero rakes, tire deg & fuel balance" },
          { day: "SAT", session: "FP3 + Q1 · Q2 · Q3 Qualifying", detail: "Knockout shootout for Sunday Pole" },
          { day: "SPR", session: "Sprint (6 Select Weekends)", detail: "100 km flat-out dash · Top 8 score" },
          { day: "SUN", session: "The Grand Prix", detail: "Standing start · Mandatory 2-compound pit stop" },
        ].map((item) => (
          <div
            key={item.day}
            className="flex items-center gap-4 rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3"
          >
            <span
              className="flex h-10 w-12 shrink-0 items-center justify-center rounded-xl font-mono text-xs font-bold text-[var(--accent-f1)]"
              style={{ backgroundColor: "color-mix(in srgb, var(--accent-f1) 16%, transparent)" }}
            >
              {item.day}
            </span>
            <div className="min-w-0">
              <p className="font-display text-sm font-semibold text-white">
                {item.session}
              </p>
              <p className="truncate text-xs text-zinc-400">{item.detail}</p>
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (step.visualType === "points") {
    return (
      <div className="space-y-2.5">
        <p className="font-mono text-[11px] uppercase tracking-wider text-zinc-400">
          Grand Prix Top-10 Scoring Scale
        </p>
        {POINTS_SCALE.map((pts, i) => (
          <div key={i} className="flex items-center gap-3 text-xs">
            <span className="w-7 font-mono text-zinc-400">P{i + 1}</span>
            <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-white/[0.06]">
              <div
                className="h-full rounded-full bg-[var(--accent-f1)]"
                style={{ width: `${(pts / 25) * 100}%` }}
              />
            </div>
            <span className="w-10 text-right font-mono font-semibold text-white">
              {pts}
            </span>
          </div>
        ))}
      </div>
    );
  }

  if (step.visualType === "flags") {
    return (
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        {TRACK_FLAGS.map((flag) => (
          <div
            key={flag.name}
            className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.03] p-3"
          >
            <span
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-white/15"
              style={{ backgroundColor: `${flag.color}25` }}
            >
              <Flag className="h-4 w-4" style={{ color: flag.color }} />
            </span>
            <div>
              <p className="font-display text-xs font-semibold text-white">
                {flag.name} Flag
              </p>
              <p className="text-[11px] text-zinc-400">{flag.meaning}</p>
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
        <div className="flex items-center justify-between font-mono text-xs text-zinc-400">
          <span>Detection Gap</span>
          <span className="text-[var(--accent-f1)]">&lt;= 1.000 sec</span>
        </div>
        <div className="mt-4 flex items-center justify-between gap-4">
          <div className="rounded-xl border border-white/15 bg-black/50 px-3 py-2 text-center">
            <p className="font-mono text-[10px] text-zinc-400">Chasing Car</p>
            <p className="font-display text-sm font-bold text-[var(--accent-f1)]">
              DRS OPEN
            </p>
          </div>
          <div className="h-[2px] flex-1 bg-gradient-to-r from-[var(--accent-f1)] to-white/30" />
          <div className="rounded-xl border border-white/15 bg-black/50 px-3 py-2 text-center">
            <p className="font-mono text-[10px] text-zinc-400">Lead Car</p>
            <p className="font-display text-sm font-bold text-white">
              DEFENDING
            </p>
          </div>
        </div>
        <p className="mt-4 text-xs leading-relaxed text-zinc-300">
          Flattening the upper rear-wing flap slices drag by ~20–25%, giving
          the chasing car +15–20 km/h down the straight—evolving into
          dual-wing Active Aero + Overtake Mode in 2026+.
        </p>
      </div>
    </div>
  );
}

export function F1In60sSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const triggerRef = useRef<ScrollTrigger | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [progress, setProgress] = useState(0);
  const { prefersReducedMotion, setActiveSectionId, scrollToSection, scrollToY } = useScrollContext();

  const activeStep = F1_60S_STEPS[activeIndex] ?? F1_60S_STEPS[0];

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const ctx = gsap.context(() => {
      const st = ScrollTrigger.create({
        trigger: el,
        start: "top top",
        end: prefersReducedMotion ? "bottom top" : `+=${F1_60S_STEPS.length * 30}%`,
        pin: !prefersReducedMotion,
        scrub: !prefersReducedMotion,
        onEnter: () => setActiveSectionId("f1-in-60s"),
        onEnterBack: () => setActiveSectionId("f1-in-60s"),
        onUpdate: (self) => {
          setProgress(self.progress);
          if (!prefersReducedMotion) {
            const idx = Math.min(
              F1_60S_STEPS.length - 1,
              Math.floor(self.progress * F1_60S_STEPS.length)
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

  const selectStep = useCallback(
    (index: number) => {
      const clamped = Math.max(0, Math.min(F1_60S_STEPS.length - 1, index));
      if (prefersReducedMotion || !triggerRef.current) {
        setActiveIndex(clamped);
        setProgress((clamped + 1) / F1_60S_STEPS.length);
        return;
      }
      const st = triggerRef.current;
      const targetProgress = (clamped + 0.35) / F1_60S_STEPS.length;
      scrollToY(st.start + (st.end - st.start) * targetProgress);
    },
    [prefersReducedMotion, scrollToY]
  );

  return (
    <div className="relative">
      <section
        id="f1-in-60s"
        ref={sectionRef}
        aria-label="F1 in 60 seconds"
        className="relative flex min-h-screen w-full flex-col justify-between overflow-hidden border-t border-white/10 bg-[#050505] pt-20 pb-8"
      >
      <div
        aria-hidden="true"
        className="telemetry-grid pointer-events-none absolute inset-0 opacity-30"
      />

      {/* Header */}
      <div className="relative z-10 mx-auto w-full max-w-7xl px-4 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[var(--accent-f1)]">
              F1 in 60 Seconds
            </span>
            <h2 className="mt-1 font-display text-2xl font-bold tracking-tight text-white sm:text-4xl">
              The Rules of Speed, Distilled.
            </h2>
          </div>
          <div className="flex items-center gap-3">
            <span className="font-mono text-xs text-zinc-400">
              <strong className="text-white">{activeStep.stepNumber}</strong>
            </span>
            <button
              type="button"
              onClick={() => scrollToSection("car-anatomy")}
              className="rounded-full border border-white/15 bg-white/[0.04] px-3 py-1 font-mono text-[10px] uppercase tracking-wider text-zinc-300 transition hover:border-white/35 hover:text-white"
            >
              Skip ↓
            </button>
          </div>
        </div>

        <div className="mt-3 h-[2px] w-full overflow-hidden rounded-full bg-white/10">
          <div
            className="h-full bg-[var(--accent-f1)] transition-all duration-150"
            style={{
              width: `${Math.max(
                ((activeIndex + 1) / F1_60S_STEPS.length) * 100,
                progress * 100
              )}%`,
            }}
          />
        </div>
      </div>

      {/* Main Content */}
      <div className="relative z-10 mx-auto my-auto grid w-full max-w-7xl grid-cols-1 items-center gap-6 px-4 py-6 sm:px-6 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeStep.id}
              initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? undefined : { opacity: 0, y: -10 }}
              transition={{ duration: 0.28 }}
              className="space-y-4"
            >
              <span className="inline-block rounded-full border border-white/12 bg-white/[0.04] px-3 py-1 font-mono text-[11px] uppercase tracking-wider text-zinc-300">
                {activeStep.title}
              </span>
              <h3 className="font-display text-3xl font-bold leading-tight tracking-tight text-white sm:text-5xl">
                {activeStep.headline}
              </h3>
              <p className="text-sm leading-relaxed text-zinc-400 sm:text-base">
                {activeStep.summary}
              </p>

              <ul className="space-y-2 border-t border-white/10 pt-4">
                {activeStep.bullets.map((bullet) => (
                  <li
                    key={bullet}
                    className="flex items-start gap-2.5 text-xs text-zinc-200 sm:text-sm"
                  >
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent-f1)]" />
                    <span>{bullet}</span>
                  </li>
                ))}
              </ul>

              <div
                className="inline-flex items-center gap-3 rounded-2xl border px-4 py-2.5"
                style={{
                  borderColor: "color-mix(in srgb, var(--accent-f1) 35%, transparent)",
                  backgroundColor: "color-mix(in srgb, var(--accent-f1) 12%, transparent)",
                }}
              >
                <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--accent-f1)]">
                  {activeStep.accentStat.label}
                </span>
                <span className="font-display text-base font-bold text-white">
                  {activeStep.accentStat.value}
                </span>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="lg:col-span-6">
          <div className="glass-card rounded-3xl p-5 sm:p-7">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeStep.id}
                initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={prefersReducedMotion ? undefined : { opacity: 0 }}
                transition={{ duration: 0.26 }}
              >
                <StepVisual step={activeStep} />
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* Step Selector Pills */}
      <div className="relative z-10 mx-auto w-full max-w-7xl px-4 sm:px-6">
        <div className="glass-pill flex items-center gap-2 overflow-x-auto rounded-2xl p-2 no-scrollbar">
          {F1_60S_STEPS.map((step, idx) => (
            <button
              key={step.id}
              type="button"
              onClick={() => selectStep(idx)}
              className={`flex-1 shrink-0 rounded-xl px-3 py-2 font-mono text-xs transition ${
                idx === activeIndex
                  ? "bg-[var(--accent-f1)] font-semibold text-white"
                  : "bg-white/[0.03] text-zinc-400 hover:bg-white/[0.08] hover:text-white"
              }`}
            >
              {step.title}
            </button>
          ))}
        </div>
      </div>
      </section>
    </div>
  );
}
