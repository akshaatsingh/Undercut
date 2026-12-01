"use client";

import { ArrowUpRight, CheckCircle2, LayoutGrid } from "lucide-react";
import { SITE_SECTIONS } from "@/lib/data";
import {
  SIDEBAR_VIEW_IDS,
  useTeamTheme,
  type SubpageViewId,
} from "@/components/layout/TeamThemeContext";

export function RoadmapFooter() {
  const { openPageView } = useTeamTheme();

  return (
    <footer
      id="roadmap-preview"
      className="border-t border-white/10 bg-[#050505] py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[var(--accent-f1)]">
              Pitwall Directory · Main Page &amp; Dedicated Views
            </p>
            <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Explore Every F1 Topic in PITWALL
            </h2>
          </div>
          <button
            type="button"
            onClick={() => openPageView("hero")}
            className="inline-flex items-center gap-1.5 self-start rounded-full border border-white/15 bg-white/[0.04] px-4 py-2 text-xs font-medium text-zinc-200 transition hover:border-white/30 hover:text-white"
          >
            Back to Top
            <ArrowUpRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {SITE_SECTIONS.map((sec) => {
            const isDedicatedView = SIDEBAR_VIEW_IDS.includes(
              sec.id as SubpageViewId
            );
            return (
              <button
                key={sec.id}
                type="button"
                onClick={() => openPageView(sec.id)}
                className="rounded-2xl border border-white/10 bg-white/[0.025] p-4 text-left transition hover:border-[var(--accent-f1)] hover:bg-white/[0.05]"
              >
                <div className="flex items-center justify-between">
                  <span className="font-display text-sm font-semibold text-white">
                    {sec.shortTitle}
                  </span>
                  {isDedicatedView ? (
                    <span className="inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-wider text-zinc-300">
                      <LayoutGrid className="h-3 w-3 text-[var(--accent-f1)]" />
                      Open View
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-wider text-emerald-300">
                      <CheckCircle2 className="h-3 w-3" />
                      Main Page
                    </span>
                  )}
                </div>
                <p className="mt-1.5 text-xs text-zinc-400">{sec.title}</p>
              </button>
            );
          })}
        </div>

        <div className="mt-14 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-8 text-xs text-zinc-500 lg:flex-row lg:items-center">
          <div className="space-y-1">
            <p>
              <strong className="text-zinc-300">
                PITWALL: The Complete F1 Guide
              </strong>{" "}
              — Unofficial fan project, not affiliated with Formula 1, FIA, or
              any Formula 1 constructor.
            </p>
            <p className="text-[11px] text-zinc-500">
              3D Assets: RB22 by Tyler_Dave (CC BY 4.0) · Ferrari SF-25 by Abu
              Saif (CC BY 4.0) · McLaren MCL39 by shunqi (CC BY 4.0) · Mercedes
              W14 by MattsActuallyUsefulModels (CC BY-NC-SA 4.0) · Sauber C42
              (WTFPL).
            </p>
          </div>
          <p className="font-mono text-[11px] text-zinc-500">
            Live data via OpenF1 &amp; Jolpica-F1 APIs · All part prices are
            approximate estimates
          </p>
        </div>
      </div>
    </footer>
  );
}
