"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Sparkles, Zap } from "lucide-react";
import { PRESENT_FUTURE_DATA } from "@/lib/data";
import { useScrollContext } from "@/components/layout/ScrollProvider";

gsap.registerPlugin(ScrollTrigger);

export function PresentFutureSection({
  embedded = false,
}: {
  embedded?: boolean;
}) {
  const sectionRef = useRef<HTMLElement>(null);
  const parallaxTextRef = useRef<HTMLDivElement>(null);
  const { prefersReducedMotion, setActiveSectionId } = useScrollContext();

  useEffect(() => {
    if (embedded) return;
    const el = sectionRef.current;
    if (!el) return;

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: el,
        start: "top 60%",
        end: "bottom 40%",
        onEnter: () => setActiveSectionId("present-future"),
        onEnterBack: () => setActiveSectionId("present-future"),
      });

      if (!prefersReducedMotion && parallaxTextRef.current) {
        gsap.fromTo(
          parallaxTextRef.current,
          { y: 40, opacity: 0.7 },
          {
            y: -40,
            opacity: 1,
            ease: "none",
            scrollTrigger: {
              trigger: parallaxTextRef.current,
              start: "top bottom",
              end: "bottom top",
              scrub: true,
            },
          }
        );
      }
    }, sectionRef);

    return () => ctx.revert();
  }, [embedded, prefersReducedMotion, setActiveSectionId]);

  return (
    <section
      id="present-future"
      ref={sectionRef}
      aria-label="Present and Future of Formula 1"
      className="relative overflow-hidden border-t border-white/10 bg-[#050505] py-24 sm:py-32"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.2em] text-[var(--accent-f1)]">
          <Zap className="h-3.5 w-3.5" />
          Present &amp; Future
        </span>
        <h2 className="mt-2 max-w-4xl font-display text-3xl font-bold tracking-[-0.03em] text-white sm:text-5xl">
          {PRESENT_FUTURE_DATA.currentEraTitle}
        </h2>
        <p className="mt-4 max-w-2xl text-sm leading-relaxed text-zinc-400 sm:text-base">
          {PRESENT_FUTURE_DATA.currentEraSummary}
        </p>

        {/* Regulation Pillars */}
        <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {PRESENT_FUTURE_DATA.regChanges.map((reg) => (
            <div key={reg.title} className="glass-card rounded-3xl p-6">
              <p className="font-mono text-xs font-semibold text-[var(--accent-f1)]">
                {reg.metric}
              </p>
              <h3 className="mt-2 font-display text-lg font-bold text-white">
                {reg.title}
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-zinc-400 sm:text-sm">
                {reg.detail}
              </p>
            </div>
          ))}
        </div>

        {/* Upcoming Trends */}
        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
          {PRESENT_FUTURE_DATA.trends.map((trend) => (
            <div
              key={trend.title}
              className="rounded-3xl border border-white/10 bg-white/[0.02] p-6"
            >
              <span className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-0.5 font-mono text-[10px] uppercase tracking-wider text-zinc-300">
                {trend.tag}
              </span>
              <h3 className="mt-3 font-display text-xl font-bold text-white">
                {trend.title}
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-zinc-400 sm:text-sm">
                {trend.description}
              </p>
            </div>
          ))}
        </div>

        {/* Parallax Closing Scene */}
        <div className="relative mt-20 overflow-hidden rounded-[2.25rem] border border-white/10 bg-gradient-to-b from-[#0f0f14] to-[#050505] px-6 py-24 text-center sm:py-32">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-1/2 h-[420px] w-[420px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[var(--accent-f1)] opacity-20 blur-[120px]"
          />
          <div ref={parallaxTextRef} className="relative z-10 mx-auto max-w-3xl">
            <span
              className="inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1 font-mono text-[11px] uppercase tracking-[0.22em] text-[var(--accent-f1)]"
              style={{
                borderColor: "color-mix(in srgb, var(--accent-f1) 45%, transparent)",
                backgroundColor: "color-mix(in srgb, var(--accent-f1) 12%, transparent)",
              }}
            >
              <Sparkles className="h-3.5 w-3.5" />
              The Future of Formula 1
            </span>
            <h3 className="mt-5 font-display text-4xl font-bold leading-tight tracking-[-0.04em] text-white sm:text-6xl">
              Zero-carbon fuel. Active wings.{" "}
              <span className="text-[var(--accent-f1)]">Pure racing instinct.</span>
            </h3>
            <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-zinc-400 sm:text-base">
              Even as artificial telemetry, synthetic fuels, and active
              aerodynamics reshape the machine, Formula 1 always comes down to
              millimeters at 340 km/h and one brave human behind the wheel.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
