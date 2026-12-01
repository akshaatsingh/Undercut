"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { motion, useInView } from "framer-motion";
import { BarChart3, Info, Layers } from "lucide-react";
import { CAR_PARTS, formatUsd, getCarCostBreakdown } from "@/lib/data";
import { useScrollContext } from "@/components/layout/ScrollProvider";

type ChartView = "components" | "categories";

function AnimatedUsdCounter({ target }: { target: number }) {
  const { prefersReducedMotion } = useScrollContext();
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (!inView || prefersReducedMotion) return;

    let rafId = 0;
    const duration = 1200;
    const start = performance.now();

    const step = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplay(Math.round(target * eased));
      if (t < 1) rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [inView, target, prefersReducedMotion]);

  const value = prefersReducedMotion ? target : display;

  return (
    <span ref={ref} className="font-mono">
      ~{formatUsd(value)}
    </span>
  );
}

export function CarCostBreakdown() {
  const { prefersReducedMotion } = useScrollContext();
  const [view, setView] = useState<ChartView>("components");
  const containerRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(containerRef, { once: true, margin: "-80px" });

  const { groups, totalUsd } = useMemo(() => getCarCostBreakdown(), []);

  const sortedParts = useMemo(
    () => [...CAR_PARTS].sort((a, b) => b.estimatedCostUsd - a.estimatedCostUsd),
    []
  );

  const maxPartCost = sortedParts[0]?.estimatedCostUsd ?? 1;
  const maxGroupCost = groups[0]?.totalUsd ?? 1;

  return (
    <section
      id="cost-breakdown"
      ref={containerRef}
      aria-label="Cost of a whole F1 car breakdown"
      className="relative border-t border-white/10 bg-[#050505] py-24 sm:py-32"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        {/* Header */}
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-white/12 bg-white/[0.04] px-3 py-1 font-mono text-[11px] uppercase tracking-[0.2em] text-[var(--accent-f1)]">
              <BarChart3 className="h-3.5 w-3.5" />
              Car Cost Breakdown
            </span>
            <h2 className="mt-4 font-display text-3xl font-bold tracking-[-0.03em] text-white sm:text-5xl">
              What does a whole F1 car cost?
            </h2>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-zinc-400 sm:text-base">
              Summing all 13 major chassis, aerodynamic, and season power-unit
              allocations reveals why Formula 1 engineering operates under a
              strict FIA Financial Regulations cost cap.
            </p>
          </div>

          <div className="glass-card rounded-3xl px-6 py-5">
            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-zinc-400">
              Combined Component &amp; PU Allocation
            </p>
            <p className="mt-1 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
              <AnimatedUsdCounter target={totalUsd} />
            </p>
            <p className="mt-1 font-mono text-[11px] text-[var(--accent-f1)]">
              Approximate estimates · Single car + season PU lease
            </p>
          </div>
        </div>

        {/* Category Summary Cards */}
        <div className="mt-10 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {groups.map((group) => {
            const share = ((group.totalUsd / totalUsd) * 100).toFixed(1);
            return (
              <div
                key={group.category}
                className="glass-card rounded-2xl p-4 transition hover:border-white/20"
              >
                <div className="flex items-center justify-between">
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: group.color }}
                  />
                  <span className="font-mono text-xs text-zinc-400">
                    {share}%
                  </span>
                </div>
                <p className="mt-3 text-xs font-medium text-zinc-300">
                  {group.category}
                </p>
                <p className="mt-1 font-mono text-xl font-semibold text-white">
                  {formatUsd(group.totalUsd)}
                </p>
                <p className="mt-0.5 text-[11px] text-zinc-500">
                  {group.parts.length} subsystems
                </p>
              </div>
            );
          })}
        </div>

        {/* Interactive Chart Card */}
        <div className="glass-card mt-8 rounded-3xl p-5 sm:p-8">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
            <div className="flex items-center gap-2">
              <Layers className="h-4 w-4 text-[var(--accent-f1)]" />
              <span className="font-display text-base font-semibold text-white">
                {view === "components"
                  ? "All 13 Components (Approximate Estimates)"
                  : "Grouped by Engineering System"}
              </span>
            </div>

            <div className="flex rounded-full border border-white/10 bg-black/40 p-1">
              <button
                type="button"
                onClick={() => setView("components")}
                className={`rounded-full px-3.5 py-1 text-xs font-medium transition ${
                  view === "components"
                    ? "bg-[var(--accent-f1)] text-white"
                    : "text-zinc-400 hover:text-white"
                }`}
              >
                By Component
              </button>
              <button
                type="button"
                onClick={() => setView("categories")}
                className={`rounded-full px-3.5 py-1 text-xs font-medium transition ${
                  view === "categories"
                    ? "bg-[var(--accent-f1)] text-white"
                    : "text-zinc-400 hover:text-white"
                }`}
              >
                By System
              </button>
            </div>
          </div>

          {view === "components" ? (
            <div className="space-y-3.5">
              {sortedParts.map((part, idx) => {
                // Use log-scaled visual width so $10.5M PU doesn't crush $18K Halo into 1px,
                // while keeping exact dollar labels transparent.
                const ratio =
                  Math.log10(part.estimatedCostUsd) / Math.log10(maxPartCost);
                const widthPct = Math.max(12, Math.round(ratio * 100));

                return (
                  <div key={part.id} className="space-y-1.5">
                    <div className="flex items-baseline justify-between gap-4 text-xs sm:text-sm">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="font-mono text-[11px] text-zinc-500">
                          {String(part.index).padStart(2, "0")}
                        </span>
                        <span className="truncate font-medium text-white">
                          {part.name}
                        </span>
                        <span className="hidden text-[11px] text-zinc-500 sm:inline">
                          · {part.category}
                        </span>
                      </div>
                      <span className="shrink-0 font-mono font-semibold text-zinc-200">
                        {formatUsd(part.estimatedCostUsd)}
                      </span>
                    </div>

                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-white/[0.06]">
                      <motion.div
                        initial={
                          prefersReducedMotion ? false : { width: 0 }
                        }
                        animate={
                          isInView
                            ? { width: `${widthPct}%` }
                            : { width: 0 }
                        }
                        transition={{
                          duration: prefersReducedMotion ? 0 : 0.7,
                          delay: prefersReducedMotion ? 0 : idx * 0.035,
                          ease: "easeOut",
                        }}
                        className="h-full rounded-full"
                        style={{
                          background:
                            "linear-gradient(90deg, var(--accent-f1), color-mix(in srgb, var(--accent-f1) 60%, #ffffff))",
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="space-y-5">
              {groups.map((group, idx) => {
                const widthPct = Math.max(
                  8,
                  Math.round((group.totalUsd / maxGroupCost) * 100)
                );
                return (
                  <div key={group.category} className="space-y-2">
                    <div className="flex items-baseline justify-between gap-4">
                      <span className="font-display text-sm font-semibold text-white sm:text-base">
                        {group.category}
                      </span>
                      <span className="font-mono text-sm font-semibold text-zinc-200">
                        {formatUsd(group.totalUsd)}
                      </span>
                    </div>
                    <div className="h-4 w-full overflow-hidden rounded-full bg-white/[0.06]">
                      <motion.div
                        initial={
                          prefersReducedMotion ? false : { width: 0 }
                        }
                        animate={
                          isInView
                            ? { width: `${widthPct}%` }
                            : { width: 0 }
                        }
                        transition={{
                          duration: prefersReducedMotion ? 0 : 0.75,
                          delay: prefersReducedMotion ? 0 : idx * 0.08,
                          ease: "easeOut",
                        }}
                        className="h-full rounded-full"
                        style={{ backgroundColor: group.color }}
                      />
                    </div>
                    <p className="text-xs text-zinc-400">
                      Includes:{" "}
                      {group.parts.map((p) => p.name).join(" · ")}
                    </p>
                  </div>
                );
              })}
            </div>
          )}

          {/* Legal & Scale Footnote */}
          <div className="mt-6 flex items-start gap-2.5 rounded-2xl border border-white/10 bg-white/[0.02] p-4 text-xs leading-relaxed text-zinc-400">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-f1)]" />
            <div>
              <strong className="text-zinc-200">
                Approximate Estimates &amp; Scale Note:
              </strong>{" "}
              Component bars use a logarithmic scale so smaller safety parts
              (like the $18,000 Halo) remain legible alongside a ~$10.5M
              customer Power Unit season allocation. Actual build costs exclude
              multi-million-dollar wind-tunnel R&amp;D, spares, and crash
              replacements governed by the FIA Cost Cap.
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
