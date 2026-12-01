"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  CalendarClock,
  Flag,
  Radio,
  RefreshCw,
  TrendingUp,
  Trophy,
} from "lucide-react";
import { useScrollContext } from "@/components/layout/ScrollProvider";
import type { StandingsPayload } from "@/types/f1";

gsap.registerPlugin(ScrollTrigger);

const SEASON_OPTIONS = [
  { value: "current", label: "Live Current Season" },
  { value: "2026", label: "Season 2026" },
  { value: "2025", label: "Season 2025" },
  { value: "2024", label: "Season 2024" },
  { value: "2023", label: "Season 2023" },
  { value: "2022", label: "Season 2022" },
  { value: "2021", label: "Season 2021" },
];

function useCountdown(targetIso: string | undefined) {
  const [label, setLabel] = useState("--d --h --m");

  useEffect(() => {
    if (!targetIso) return;
    const update = () => {
      const diff = new Date(targetIso).getTime() - Date.now();
      if (Number.isNaN(diff) || diff <= 0) {
        setLabel("Race Week Live / Completed");
        return;
      }
      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hrs = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const mins = Math.floor((diff / (1000 * 60)) % 60);
      setLabel(`${days}d ${hrs}h ${mins}m`);
    };
    update();
    const id = window.setInterval(update, 30000);
    return () => window.clearInterval(id);
  }, [targetIso]);

  return label;
}

export function StandingsSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const [season, setSeason] = useState("current");
  const [tab, setTab] = useState<"drivers" | "constructors">("drivers");
  const [data, setData] = useState<StandingsPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const { setActiveSectionId } = useScrollContext();

  const countdown = useCountdown(data?.nextRace.dateIso);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: el,
        start: "top 60%",
        end: "bottom 40%",
        onEnter: () => setActiveSectionId("standings"),
        onEnterBack: () => setActiveSectionId("standings"),
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [setActiveSectionId]);

  const fetchSeasonData = useCallback(
    async (targetSeason: string, force = false) => {
      if (force) setRefreshing(true);
      else setLoading(true);

      try {
        const res = await fetch(
          `/api/f1?season=${targetSeason}${force ? "&refresh=1" : ""}`,
          force ? { cache: "no-store" } : undefined
        );
        if (res.ok) {
          const json = (await res.json()) as StandingsPayload;
          setData(json);
        }
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    []
  );

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/f1?season=${season}`);
        if (res.ok && active) {
          const json = (await res.json()) as StandingsPayload;
          if (active) setData(json);
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, [season]);

  const displaySeason = data?.season ?? (season === "current" ? "2026" : season);
  const maxDriverPts = data?.drivers[0]?.points || 1;
  const maxTeamPts = data?.constructors[0]?.points || 1;

  // Build SVG points progression lines for top 3 leaders
  const leaderCodes = data?.progression[0]
    ? Object.keys(data.progression[0].leaders)
    : [];
  const maxProgPts = Math.max(
    1,
    ...(data?.progression.flatMap((p) => Object.values(p.leaders)) ?? [1])
  );
  const lineColors = leaderCodes.map(
    (_, idx) => data?.drivers[idx]?.teamColor ?? "#E10600"
  );

  return (
    <section
      id="standings"
      ref={sectionRef}
      aria-label="Live Standings and Championship Data"
      className="relative border-t border-white/10 bg-[#050505] py-24 sm:py-32"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div>
            <span className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-[var(--accent-f1)]">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
              </span>
              <Radio className="h-3.5 w-3.5" />
              Live F1 Telemetry · {displaySeason}
              {data?.round ? ` · Round ${data.round}` : ""}
            </span>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-[-0.03em] text-white sm:text-5xl">
              Championship Standings.
            </h2>
          </div>

          {/* Season Selector, Refresh & Table Toggle */}
          <div className="flex flex-wrap items-center gap-3">
            <label htmlFor="season-select" className="sr-only">
              Select Formula 1 season
            </label>
            <select
              id="season-select"
              value={season}
              onChange={(e) => setSeason(e.target.value)}
              className="rounded-full border border-white/15 bg-[#0e0e12] px-4 py-2 font-mono text-xs text-white focus:border-[var(--accent-f1)] focus:outline-none"
            >
              {SEASON_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => fetchSeasonData(season, true)}
              disabled={refreshing || loading}
              aria-label="Refresh live standings"
              className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.04] px-3.5 py-2 font-mono text-xs text-zinc-200 transition hover:border-white/30 hover:text-white disabled:opacity-50"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`}
              />
              <span>{refreshing ? "Syncing..." : "Refresh"}</span>
            </button>

            <div className="flex rounded-full border border-white/10 bg-white/[0.03] p-1">
              <button
                type="button"
                onClick={() => setTab("drivers")}
                className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                  tab === "drivers"
                    ? "bg-[var(--accent-f1)] text-white"
                    : "text-zinc-400 hover:text-white"
                }`}
              >
                Drivers
              </button>
              <button
                type="button"
                onClick={() => setTab("constructors")}
                className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                  tab === "constructors"
                    ? "bg-[var(--accent-f1)] text-white"
                    : "text-zinc-400 hover:text-white"
                }`}
              >
                Constructors
              </button>
            </div>
          </div>
        </div>

        {/* Top Cards: Next Race Countdown & Latest Result */}
        <div className="mt-8 grid grid-cols-1 gap-4 lg:grid-cols-12">
          <div className="glass-card flex flex-col justify-between rounded-3xl p-6 lg:col-span-5">
            <div>
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-[var(--accent-f1)]">
                  <CalendarClock className="h-3.5 w-3.5" />
                  Next Grand Prix Countdown
                </span>
                <span className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-0.5 font-mono text-[10px] text-zinc-400">
                  {data?.source === "cached-snapshot" ? "Cached" : "Live API"}
                </span>
              </div>
              {loading ? (
                <div className="mt-4 h-16 animate-pulse rounded-2xl bg-white/[0.06]" />
              ) : (
                <>
                  <h3 className="mt-3 font-display text-2xl font-bold text-white">
                    {data?.nextRace.raceName}
                  </h3>
                  <p className="text-xs text-zinc-400">
                    {data?.nextRace.circuitName} · {data?.nextRace.country}
                  </p>
                  <p className="mt-4 font-mono text-2xl font-bold tracking-tight text-white sm:text-3xl">
                    {countdown}
                  </p>
                </>
              )}
            </div>
          </div>

          <div className="glass-card rounded-3xl p-6 lg:col-span-7">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-zinc-300">
                <Flag className="h-3.5 w-3.5 text-[var(--accent-f1)]" />
                Latest Classification ({data?.latestRace.raceName ?? "Loading..."})
              </span>
              <span className="font-mono text-xs text-zinc-500">
                {data?.latestRace.date}
              </span>
            </div>

            {loading ? (
              <div className="mt-4 grid grid-cols-3 gap-3">
                {[0, 1, 2].map((i) => (
                  <div
                    key={i}
                    className="h-20 animate-pulse rounded-2xl bg-white/[0.06]"
                  />
                ))}
              </div>
            ) : (
              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
                {data?.latestRace.podium.map((p) => (
                  <div
                    key={p.position}
                    className="rounded-2xl border border-white/10 bg-white/[0.03] p-3.5"
                  >
                    <span className="font-mono text-xs font-bold text-[var(--accent-f1)]">
                      P{p.position}
                    </span>
                    <p className="mt-1 truncate font-display text-sm font-bold text-white">
                      {p.driverName}
                    </p>
                    <p className="truncate text-[11px] text-zinc-400">
                      {p.teamName}
                    </p>
                    <p className="mt-1 font-mono text-[11px] text-zinc-300">
                      {p.timeOrStatus}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Main Standings Table + Points Progression Chart */}
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="glass-card rounded-3xl p-6 lg:col-span-7">
            <div className="mb-4 flex items-center justify-between">
              <span className="flex items-center gap-2 font-display text-lg font-bold text-white">
                <Trophy className="h-4 w-4 text-[var(--accent-f1)]" />
                {tab === "drivers"
                  ? `${displaySeason} Drivers' Championship`
                  : `${displaySeason} Constructors' Championship`}
              </span>
              <span className="font-mono text-xs text-zinc-400">PTS / WINS</span>
            </div>

            {loading ? (
              <div className="space-y-3">
                {Array.from({ length: 6 }).map((_, idx) => (
                  <div
                    key={idx}
                    className="h-10 animate-pulse rounded-xl bg-white/[0.05]"
                  />
                ))}
              </div>
            ) : tab === "drivers" ? (
              <div className="space-y-2.5">
                {data?.drivers.map((row) => {
                  const pct = Math.max(
                    6,
                    Math.round((row.points / maxDriverPts) * 100)
                  );
                  return (
                    <div
                      key={row.driverCode}
                      className="rounded-2xl border border-white/[0.06] bg-white/[0.02] px-3.5 py-2.5"
                    >
                      <div className="flex items-center justify-between gap-3 text-xs sm:text-sm">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span className="w-5 font-mono text-zinc-500">
                            {row.position}
                          </span>
                          <span
                            className="h-3 w-1 rounded-full"
                            style={{ backgroundColor: row.teamColor }}
                          />
                          <span className="truncate font-semibold text-white">
                            {row.driverName}
                          </span>
                          <span className="hidden text-xs text-zinc-400 sm:inline">
                            {row.teamName}
                          </span>
                        </div>
                        <span className="shrink-0 font-mono font-semibold text-white">
                          {row.points}{" "}
                          <span className="text-[11px] font-normal text-zinc-400">
                            ({row.wins}W)
                          </span>
                        </span>
                      </div>
                      <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/[0.06]">
                        <div
                          className="h-full rounded-full transition-all duration-500"
                          style={{
                            width: `${pct}%`,
                            backgroundColor: row.teamColor,
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="space-y-3">
                {data?.constructors.map((row) => {
                  const pct = Math.max(
                    6,
                    Math.round((row.points / maxTeamPts) * 100)
                  );
                  return (
                    <div
                      key={row.teamName}
                      className="rounded-2xl border border-white/[0.06] bg-white/[0.02] px-4 py-3"
                    >
                      <div className="flex items-center justify-between gap-3 text-sm">
                        <div className="flex items-center gap-2.5">
                          <span className="w-5 font-mono text-zinc-500">
                            {row.position}
                          </span>
                          <span
                            className="h-3.5 w-1.5 rounded-full"
                            style={{ backgroundColor: row.teamColor }}
                          />
                          <span className="font-semibold text-white">
                            {row.teamName}
                          </span>
                        </div>
                        <span className="font-mono font-semibold text-white">
                          {row.points}{" "}
                          <span className="text-xs font-normal text-zinc-400">
                            ({row.wins}W)
                          </span>
                        </span>
                      </div>
                      <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-white/[0.06]">
                        <div
                          className="h-full rounded-full transition-all duration-500"
                          style={{
                            width: `${pct}%`,
                            backgroundColor: row.teamColor,
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Points Progression Chart */}
          <div className="glass-card flex flex-col justify-between rounded-3xl p-6 lg:col-span-5">
            <div>
              <div className="flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-[var(--accent-f1)]" />
                <h3 className="font-display text-lg font-bold text-white">
                  Title Contenders Progression
                </h3>
              </div>
              <p className="mt-1 text-xs text-zinc-400">
                Points trajectory across the {displaySeason} campaign
                checkpoints.
              </p>

              <div className="mt-6 rounded-2xl border border-white/[0.06] bg-black/40 p-4">
                <svg viewBox="0 0 360 200" className="h-48 w-full">
                  {[40, 80, 120, 160].map((y) => (
                    <line
                      key={y}
                      x1={24}
                      y1={y}
                      x2={340}
                      y2={y}
                      stroke="rgba(255,255,255,0.06)"
                    />
                  ))}
                  {data &&
                    leaderCodes.map((code, cIdx) => {
                      const pts = data.progression.map((p, i) => {
                        const x =
                          30 +
                          (i / Math.max(1, data.progression.length - 1)) * 300;
                        const val = p.leaders[code] ?? 0;
                        const y = 175 - (val / maxProgPts) * 145;
                        return `${x},${y}`;
                      });
                      return (
                        <g key={code}>
                          <polyline
                            fill="none"
                            stroke={lineColors[cIdx % lineColors.length]}
                            strokeWidth="2.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            points={pts.join(" ")}
                          />
                          {data.progression.map((p, i) => {
                            const x =
                              30 +
                              (i / Math.max(1, data.progression.length - 1)) *
                                300;
                            const val = p.leaders[code] ?? 0;
                            const y = 175 - (val / maxProgPts) * 145;
                            return (
                              <circle
                                key={`${code}-${p.round}`}
                                cx={x}
                                cy={y}
                                r={3.5}
                                fill={lineColors[cIdx % lineColors.length]}
                              />
                            );
                          })}
                        </g>
                      );
                    })}
                </svg>
                <div className="mt-2 flex justify-between font-mono text-[10px] text-zinc-500">
                  {data?.progression.map((p) => (
                    <span key={p.round}>{p.round}</span>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap gap-3">
              {leaderCodes.map((code, idx) => (
                <div
                  key={code}
                  className="flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 font-mono text-xs text-zinc-200"
                >
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{
                      backgroundColor: lineColors[idx % lineColors.length],
                    }}
                  />
                  {code}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
