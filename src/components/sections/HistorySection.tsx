"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Award, History } from "lucide-react";
import { HISTORY_DATA } from "@/lib/data";
import { useScrollContext } from "@/components/layout/ScrollProvider";

import { useTeamTheme } from "@/components/layout/TeamThemeContext";

gsap.registerPlugin(ScrollTrigger);

export function HistorySection({
  embedded = false,
}: {
  embedded?: boolean;
}) {
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [timelineProgress, setTimelineProgress] = useState(0);
  const { prefersReducedMotion, setActiveSectionId } = useScrollContext();
  const { openPageView } = useTeamTheme();

  useEffect(() => {
    if (embedded) return;
    const el = sectionRef.current;
    const track = trackRef.current;
    if (!el || !track) return;

    const ctx = gsap.context(() => {
      if (prefersReducedMotion) {
        ScrollTrigger.create({
          trigger: el,
          start: "top 60%",
          end: "bottom 40%",
          onEnter: () => setActiveSectionId("history"),
          onEnterBack: () => setActiveSectionId("history"),
        });
        return;
      }

      const getScrollDist = () =>
        Math.max(0, track.scrollWidth - window.innerWidth + 96);

      gsap.to(track, {
        x: () => -getScrollDist(),
        ease: "none",
        scrollTrigger: {
          trigger: el,
          start: "top top",
          end: () => `+=${Math.max(850, Math.round(getScrollDist() * 0.65))}`,
          pin: true,
          scrub: 0.6,
          invalidateOnRefresh: true,
          onEnter: () => setActiveSectionId("history"),
          onEnterBack: () => setActiveSectionId("history"),
          onUpdate: (self) => setTimelineProgress(self.progress),
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [embedded, prefersReducedMotion, setActiveSectionId]);

  return (
    <div className="relative">
      <section
        id="history"
        ref={sectionRef}
        aria-label="Formula 1 History 1950 to Present"
        className="relative flex min-h-screen w-full flex-col justify-between overflow-hidden border-t border-white/10 bg-[#050505] pt-20 pb-10"
      >
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.2em] text-[var(--accent-f1)]">
              <History className="h-3.5 w-3.5" />
              1950–Present Timeline
            </span>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-[-0.03em] text-white sm:text-5xl">
              75+ Years of Speed &amp; Survival.
            </h2>
          </div>
          <div className="flex items-center gap-3">
            <span className="font-mono text-xs text-zinc-400">
              {Math.round(timelineProgress * 100)}% Timeline
            </span>
            <button
              type="button"
              onClick={() => openPageView("present-future")}
              className="rounded-full border border-white/15 bg-white/[0.04] px-3 py-1 font-mono text-[10px] uppercase tracking-wider text-zinc-300 transition hover:border-white/35 hover:text-white"
            >
              Next: Future →
            </button>
          </div>
        </div>

        <div className="mt-3 h-[2px] w-full overflow-hidden rounded-full bg-white/10">
          <div
            className="h-full bg-[var(--accent-f1)] transition-all duration-100"
            style={{ width: `${Math.max(6, timelineProgress * 100)}%` }}
          />
        </div>
      </div>

      {/* Horizontal Milestone Track */}
      <div
        data-lenis-prevent
        onScroll={
          embedded
            ? (e) => {
                const target = e.currentTarget;
                const max = target.scrollWidth - target.clientWidth;
                if (max > 0) setTimelineProgress(target.scrollLeft / max);
              }
            : undefined
        }
        className={`my-auto w-full overflow-x-auto py-6 ${
          embedded ? "pb-4" : "no-scrollbar lg:overflow-hidden"
        }`}
      >
        <div
          ref={trackRef}
          className={`flex gap-5 px-4 sm:px-6 ${
            embedded ? "w-max" : "lg:w-max lg:px-16"
          }`}
        >
          {HISTORY_DATA.milestones.map((m) => (
            <article
              key={m.year}
              className="glass-card flex w-[310px] shrink-0 flex-col justify-between rounded-3xl p-6 sm:w-[360px]"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="font-display text-3xl font-extrabold text-[var(--accent-f1)]">
                    {m.year}
                  </span>
                  <span className="rounded-full border border-white/15 bg-white/[0.04] px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-zinc-300">
                    {m.category}
                  </span>
                </div>
                <p className="mt-1 font-mono text-[11px] uppercase tracking-wider text-zinc-400">
                  {m.era}
                </p>
                <h3 className="mt-3 font-display text-xl font-bold text-white">
                  {m.title}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-zinc-300 sm:text-sm">
                  {m.summary}
                </p>
              </div>

              <div className="mt-5 rounded-2xl border border-white/10 bg-white/[0.03] p-3 font-mono text-[11px] text-zinc-200">
                {m.highlightFact}
              </div>
            </article>
          ))}
        </div>
      </div>

      {/* All-Time Record Holders */}
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {HISTORY_DATA.records.map((rec) => (
            <div
              key={rec.title}
              className="glass-pill rounded-2xl px-4 py-3"
            >
              <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-[var(--accent-f1)]">
                <Award className="h-3 w-3" />
                {rec.title}
              </div>
              <p className="mt-1 font-display text-lg font-bold text-white">
                {rec.stat}
              </p>
              <p className="text-xs font-medium text-zinc-300">{rec.holder}</p>
            </div>
          ))}
        </div>
      </div>
      </section>
    </div>
  );
}
