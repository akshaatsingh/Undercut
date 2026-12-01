"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Flame, ShieldCheck, Thermometer, Timer } from "lucide-react";
import { TIRES_DATA } from "@/lib/data";
import { useScrollContext } from "@/components/layout/ScrollProvider";
import { useViewportActive } from "@/hooks/useViewportActive";
import { LazyCanvasShell } from "@/components/three/LazyCanvasShell";
import type { TireCompoundId } from "@/lib/rb22Loader";

gsap.registerPlugin(ScrollTrigger);

const TireCanvas = dynamic(
  () => import("@/components/three/TireCanvas").then((mod) => mod.TireCanvas),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full w-full items-center justify-center">
        <div className="h-9 w-9 animate-spin rounded-full border-2 border-white/10 border-t-[var(--accent-f1)]" />
      </div>
    ),
  }
);

export function TiresSection({
  embedded = false,
}: {
  embedded?: boolean;
}) {
  const sectionRef = useRef<HTMLElement>(null);
  const [selectedId, setSelectedId] = useState<TireCompoundId>("soft");
  const [wearPercent, setWearPercent] = useState(12);
  const isViewportActive = useViewportActive(sectionRef);
  const { prefersReducedMotion, setActiveSectionId } = useScrollContext();

  const activeCompound =
    TIRES_DATA.compounds.find((c) => c.id === selectedId) ??
    TIRES_DATA.compounds[0];

  useEffect(() => {
    if (embedded) return;
    const el = sectionRef.current;
    if (!el) return;

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: el,
        start: "top 60%",
        end: "bottom 40%",
        onEnter: () => setActiveSectionId("tires"),
        onEnterBack: () => setActiveSectionId("tires"),
        onUpdate: (self) => {
          if (!prefersReducedMotion) {
            setWearPercent(Math.round(self.progress * 92));
          }
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [embedded, prefersReducedMotion, setActiveSectionId]);

  const gripDropFactor = Math.max(
    0.58,
    1 - (wearPercent / 100) * (activeCompound.id === "soft" ? 0.36 : 0.22)
  );
  const effectiveGrip = Math.round(activeCompound.gripScore * gripDropFactor);

  return (
    <section
      id="tires"
      ref={sectionRef}
      aria-label="Pirelli Tire Compounds Explorer"
      className="relative border-t border-white/10 bg-[#050505] py-24 sm:py-32"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div>
            <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[var(--accent-f1)]">
              Contact Patch Science
            </span>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-[-0.03em] text-white sm:text-5xl">
              Five Compounds. Real Tread Design.
            </h2>
            <p className="mt-3 max-w-2xl text-sm text-zinc-400 sm:text-base">
              Inspect the 18-inch RB22 wheel &amp; tire across all five
              specifications: smooth slicks for dry asphalt, directional grooved
              Intermediates, and deep monsoon channels for Full Wets.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {TIRES_DATA.compounds.map((comp) => {
              const active = comp.id === selectedId;
              return (
                <button
                  key={comp.id}
                  type="button"
                  onClick={() => setSelectedId(comp.id)}
                  className={`flex items-center gap-2 rounded-full border px-3.5 py-2 font-mono text-xs transition ${
                    active
                      ? "border-white/40 bg-white/10 text-white"
                      : "border-white/10 bg-white/[0.03] text-zinc-400 hover:border-white/25 hover:text-white"
                  }`}
                >
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: comp.color }}
                  />
                  {comp.name}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-10 grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
          <div className="relative h-[380px] overflow-hidden rounded-3xl border border-white/10 bg-[#070709] sm:h-[460px] lg:col-span-6">
            <LazyCanvasShell fallbackLabel="3D Tire viewer requires WebGL.">
              <TireCanvas
                compound={selectedId}
                wearPercent={wearPercent}
                reducedMotion={prefersReducedMotion}
                isActive={embedded || isViewportActive}
              />
            </LazyCanvasShell>

            <div className="pointer-events-none absolute left-4 top-4 flex items-center gap-2 rounded-full border border-white/10 bg-black/65 px-3 py-1 backdrop-blur-md">
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: activeCompound.color }}
              />
              <span className="font-mono text-[10px] uppercase tracking-wider text-zinc-200">
                {activeCompound.name} ·{" "}
                {selectedId === "intermediate"
                  ? "Directional Rain Tread"
                  : selectedId === "wet"
                    ? "Monsoon Channels"
                    : "Dry Slick Profile"}
              </span>
            </div>

            <div className="pointer-events-none absolute bottom-4 right-4 rounded-2xl border border-white/10 bg-black/75 px-3.5 py-2 text-right backdrop-blur-md">
              <p className="font-mono text-[10px] uppercase tracking-wider text-zinc-400">
                Simulated Stint Wear
              </p>
              <p className="font-mono text-base font-bold text-white">
                {wearPercent}% Degraded
              </p>
            </div>
          </div>

          <div className="space-y-4 lg:col-span-6">
            <div className="glass-card rounded-3xl p-6">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs uppercase tracking-wider text-zinc-400">
                  {activeCompound.category}
                </span>
                <span
                  className="rounded-full px-3 py-0.5 font-mono text-[11px] font-semibold text-black"
                  style={{ backgroundColor: activeCompound.color }}
                >
                  {activeCompound.code}
                </span>
              </div>

              <h3 className="mt-2 font-display text-3xl font-bold text-white">
                Pirelli P-Zero {activeCompound.name}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-zinc-300">
                {activeCompound.summary}
              </p>

              <div className="mt-5 space-y-3 border-t border-white/10 pt-4">
                <div>
                  <div className="flex justify-between text-xs">
                    <span className="flex items-center gap-1.5 text-zinc-300">
                      <Flame className="h-3.5 w-3.5 text-[var(--accent-f1)]" />
                      Peak Grip (Live with {wearPercent}% wear)
                    </span>
                    <span className="font-mono text-white">
                      {effectiveGrip} / 100
                    </span>
                  </div>
                  <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-white/10">
                    <div
                      className="h-full rounded-full transition-all duration-200"
                      style={{
                        width: `${effectiveGrip}%`,
                        backgroundColor: activeCompound.color,
                      }}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-xs">
                    <span className="flex items-center gap-1.5 text-zinc-300">
                      <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
                      Stint Durability Rating
                    </span>
                    <span className="font-mono text-white">
                      {activeCompound.durabilityScore} / 100
                    </span>
                  </div>
                  <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-white/10">
                    <div
                      className="h-full rounded-full bg-zinc-200 transition-all duration-200"
                      style={{ width: `${activeCompound.durabilityScore}%` }}
                    />
                  </div>
                </div>

                {embedded && (
                  <div className="pt-1">
                    <div className="flex justify-between text-xs">
                      <label
                        htmlFor="tire-wear-slider"
                        className="font-mono text-[11px] uppercase tracking-wider text-zinc-400"
                      >
                        Simulate Stint Wear
                      </label>
                      <span className="font-mono text-white">
                        {wearPercent}%
                      </span>
                    </div>
                    <input
                      id="tire-wear-slider"
                      type="range"
                      min={0}
                      max={92}
                      value={wearPercent}
                      onChange={(e) => setWearPercent(Number(e.target.value))}
                      className="mt-1.5 w-full accent-[var(--accent-f1)]"
                    />
                  </div>
                )}
              </div>

              <div className="mt-5 grid grid-cols-2 gap-3">
                <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-3">
                  <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-zinc-400">
                    <Thermometer className="h-3 w-3 text-[var(--accent-f1)]" />
                    Optimal Temp
                  </div>
                  <p className="mt-1 font-display text-sm font-semibold text-white">
                    {activeCompound.optimalTempC}
                  </p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-3">
                  <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-zinc-400">
                    <Timer className="h-3 w-3 text-[var(--accent-f1)]" />
                    Typical Stint
                  </div>
                  <p className="mt-1 font-display text-sm font-semibold text-white">
                    {activeCompound.stintLengthLaps}
                  </p>
                </div>
              </div>

              <div className="mt-5 border-t border-white/10 pt-4">
                <div className="flex items-center justify-between text-xs">
                  <label
                    htmlFor="tire-wear-slider"
                    className="font-mono uppercase tracking-wider text-zinc-400"
                  >
                    Scrub Race Stint Degradation
                  </label>
                  <span className="font-mono text-white">{wearPercent}%</span>
                </div>
                <input
                  id="tire-wear-slider"
                  type="range"
                  min={0}
                  max={100}
                  value={wearPercent}
                  onChange={(e) => setWearPercent(Number(e.target.value))}
                  className="mt-2 w-full accent-[var(--accent-f1)]"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {TIRES_DATA.facts.map((fact) => (
                <div key={fact.label} className="glass-card rounded-2xl p-4">
                  <p className="font-mono text-[10px] uppercase tracking-wider text-zinc-400">
                    {fact.label}
                  </p>
                  <p className="mt-1 font-display text-base font-bold text-white">
                    {fact.value}
                  </p>
                  <p className="mt-1 text-[11px] leading-snug text-zinc-400">
                    {fact.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
