"use client";

import { useEffect, useState } from "react";
import { ArrowRight, CalendarClock, Radio, Trophy } from "lucide-react";
import { useTeamTheme } from "@/components/layout/TeamThemeContext";
import type { StandingsPayload } from "@/types/f1";

export function LiveStandingsStrip() {
  const { openPageView } = useTeamTheme();
  const [data, setData] = useState<StandingsPayload | null>(null);
  const [tab, setTab] = useState<"drivers" | "constructors">("drivers");

  useEffect(() => {
    let active = true;
    fetch("/api/f1?season=current")
      .then((res) => (res.ok ? res.json() : null))
      .then((json: StandingsPayload | null) => {
        if (active && json) setData(json);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const drivers = data?.drivers.slice(0, 5) ?? [];
  const constructors = data?.constructors.slice(0, 5) ?? [];

  return (
    <section
      aria-label="Current Season Live Standings Summary"
      className="border-t border-white/10 bg-[#050505] py-16"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="glass-card rounded-3xl p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-emerald-400">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
                </span>
                <Radio className="h-3.5 w-3.5" />
                Live {data?.season ?? "2026"} Standings
                {data?.round ? ` · Round ${data.round}` : ""}
              </span>
              <h2 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
                Current Season Leaderboard
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <div className="flex rounded-full border border-white/10 bg-white/[0.03] p-1">
                <button
                  type="button"
                  onClick={() => setTab("drivers")}
                  className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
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
                  className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                    tab === "constructors"
                      ? "bg-[var(--accent-f1)] text-white"
                      : "text-zinc-400 hover:text-white"
                  }`}
                >
                  Constructors
                </button>
              </div>

              <button
                type="button"
                onClick={() => openPageView("standings")}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white px-4 py-1.5 text-xs font-semibold text-black transition hover:bg-zinc-200"
              >
                <Trophy className="h-3.5 w-3.5" />
                <span>Full Live Table</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {!data ? (
            <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-5">
              {[0, 1, 2, 3, 4].map((i) => (
                <div
                  key={i}
                  className="h-20 animate-pulse rounded-2xl bg-white/[0.05]"
                />
              ))}
            </div>
          ) : (
            <>
              <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
                {tab === "drivers"
                  ? drivers.map((d) => (
                      <div
                        key={d.driverCode}
                        className="rounded-2xl border border-white/10 bg-white/[0.03] p-4"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-mono text-xs font-bold text-zinc-400">
                            P{d.position}
                          </span>
                          <span
                            className="h-2 w-6 rounded-full"
                            style={{ backgroundColor: d.teamColor }}
                          />
                        </div>
                        <p className="mt-2 truncate font-display text-sm font-bold text-white">
                          {d.driverName}
                        </p>
                        <p className="truncate text-[11px] text-zinc-400">
                          {d.teamName}
                        </p>
                        <p className="mt-2 font-mono text-base font-bold text-white">
                          {d.points}{" "}
                          <span className="text-[11px] font-normal text-zinc-400">
                            pts · {d.wins}W
                          </span>
                        </p>
                      </div>
                    ))
                  : constructors.map((c) => (
                      <div
                        key={c.teamName}
                        className="rounded-2xl border border-white/10 bg-white/[0.03] p-4"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-mono text-xs font-bold text-zinc-400">
                            P{c.position}
                          </span>
                          <span
                            className="h-2 w-6 rounded-full"
                            style={{ backgroundColor: c.teamColor }}
                          />
                        </div>
                        <p className="mt-2 truncate font-display text-sm font-bold text-white">
                          {c.teamName}
                        </p>
                        <p className="mt-2 font-mono text-base font-bold text-white">
                          {c.points}{" "}
                          <span className="text-[11px] font-normal text-zinc-400">
                            pts · {c.wins}W
                          </span>
                        </p>
                      </div>
                    ))}
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4 text-xs text-zinc-400">
                <span>
                  Latest GP:{" "}
                  <strong className="text-white">
                    {data.latestRace.raceName}
                  </strong>{" "}
                  — Winner:{" "}
                  <strong className="text-white">
                    {data.latestRace.podium[0]?.driverName ?? "TBD"}
                  </strong>{" "}
                  ({data.latestRace.date})
                </span>
                <span className="inline-flex items-center gap-1.5 font-mono text-zinc-300">
                  <CalendarClock className="h-3.5 w-3.5 text-[var(--accent-f1)]" />
                  Next: {data.nextRace.raceName} ({data.nextRace.country})
                </span>
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
