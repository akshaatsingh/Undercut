"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { AnimatePresence, motion } from "framer-motion";
import { Compass, Globe2, MapPin, Trophy, X } from "lucide-react";
import { TRACKS_DATA } from "@/lib/data";
import worldMapRaw from "@/data/world-map.json";
import { useScrollContext } from "@/components/layout/ScrollProvider";
import { useTeamTheme } from "@/components/layout/TeamThemeContext";
import type { TrackSpec } from "@/types/f1";

gsap.registerPlugin(ScrollTrigger);

interface WorldMapAsset {
  spherePath: string;
  graticulePath: string;
  countryPaths: Array<{ id: string; d: string }>;
  trackPoints: Record<string, number[]>;
  flightArcs: string[];
}

const WORLD_MAP = worldMapRaw as WorldMapAsset;

type RegionFilter = "All" | "Europe" | "Americas" | "Middle East" | "Asia-Pacific";

function getRegion(country: string): Exclude<RegionFilter, "All"> {
  if (["USA", "Canada", "Mexico", "Brazil"].includes(country)) return "Americas";
  if (["Bahrain", "Saudi Arabia", "Qatar", "UAE"].includes(country))
    return "Middle East";
  if (["Australia", "China", "Japan", "Singapore"].includes(country))
    return "Asia-Pacific";
  return "Europe";
}

const REGION_VIEWBOX: Record<RegionFilter, string> = {
  All: "0 0 1000 500",
  Europe: "410 55 210 140",
  Americas: "110 85 320 350",
  "Middle East": "515 140 200 130",
  "Asia-Pacific": "670 110 290 310",
};

/**
 * Per-track label placement offsets [dx, dy, anchor] so dense European &
 * Middle Eastern host countries stay legible without overlapping pins.
 */
const LABEL_PLACEMENT: Record<
  string,
  { dx: number; dy: number; anchor: "start" | "end" | "middle"; text?: string }
> = {
  melbourne: { dx: 8, dy: 3, anchor: "start" },
  shanghai: { dx: -8, dy: -4, anchor: "end" },
  suzuka: { dx: 8, dy: -2, anchor: "start" },
  bahrain: { dx: -7, dy: -7, anchor: "end" },
  jeddah: { dx: -8, dy: 5, anchor: "end" },
  miami: { dx: 8, dy: 4, anchor: "start", text: "USA (Miami)" },
  imola: { dx: 7, dy: 7, anchor: "start", text: "Italy (Imola)" },
  monaco: { dx: -8, dy: 7, anchor: "end" },
  barcelona: { dx: -8, dy: 2, anchor: "end" },
  montreal: { dx: 8, dy: -3, anchor: "start" },
  spielberg: { dx: 8, dy: -2, anchor: "start" },
  silverstone: { dx: -8, dy: -4, anchor: "end", text: "UK" },
  spa: { dx: -8, dy: -8, anchor: "end" },
  hungaroring: { dx: 8, dy: 6, anchor: "start" },
  zandvoort: { dx: 0, dy: -9, anchor: "middle" },
  monza: { dx: 0, dy: -8, anchor: "middle", text: "Italy (Monza)" },
  baku: { dx: 8, dy: -3, anchor: "start" },
  singapore: { dx: 8, dy: 5, anchor: "start" },
  austin: { dx: -8, dy: 3, anchor: "end", text: "USA (Austin)" },
  mexico: { dx: -8, dy: 4, anchor: "end" },
  interlagos: { dx: 8, dy: 4, anchor: "start" },
  "las-vegas": { dx: -8, dy: -4, anchor: "end", text: "USA (Vegas)" },
  lusail: { dx: 8, dy: -6, anchor: "start" },
  "abu-dhabi": { dx: 8, dy: 7, anchor: "start" },
};

export function TracksSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const [selectedTrack, setSelectedTrack] = useState<TrackSpec | null>(null);
  const [hoveredId, setHoveredId] = useState<string>(TRACKS_DATA[0]?.id ?? "");
  const [region, setRegion] = useState<RegionFilter>("All");
  const { prefersReducedMotion, setActiveSectionId } = useScrollContext();
  const { selectedTeam } = useTeamTheme();

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: el,
        start: "top 60%",
        end: "bottom 40%",
        onEnter: () => setActiveSectionId("tracks"),
        onEnterBack: () => setActiveSectionId("tracks"),
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [setActiveSectionId]);

  const visibleTracks = useMemo(() => {
    if (region === "All") return TRACKS_DATA;
    return TRACKS_DATA.filter((t) => getRegion(t.country) === region);
  }, [region]);

  const activePreview =
    TRACKS_DATA.find((t) => t.id === hoveredId) ??
    visibleTracks[0] ??
    TRACKS_DATA[0];

  return (
    <section
      id="tracks"
      ref={sectionRef}
      aria-label="Formula 1 Circuits and World Map"
      className="relative border-t border-white/10 bg-[#050505] py-24 sm:py-32"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div>
            <span
              className="font-mono text-[11px] uppercase tracking-[0.2em]"
              style={{ color: selectedTeam.accentColor }}
            >
              24 Global Circuits
            </span>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-[-0.03em] text-white sm:text-5xl">
              The World Championship Calendar.
            </h2>
            <p className="mt-3 max-w-2xl text-sm text-zinc-400 sm:text-base">
              Natural Earth geographic projection across 176 territories and
              curved great-circle race logistics. Zoom by continent or click any
              circuit for sectors and winners.
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {(
              ["All", "Europe", "Americas", "Middle East", "Asia-Pacific"] as const
            ).map((reg) => {
              const active = region === reg;
              return (
                <button
                  key={reg}
                  type="button"
                  onClick={() => setRegion(reg)}
                  style={
                    active
                      ? { backgroundColor: selectedTeam.accentColor }
                      : undefined
                  }
                  className={`rounded-full border px-3.5 py-1.5 font-mono text-[11px] transition ${
                    active
                      ? "border-transparent font-semibold text-white"
                      : "border-white/10 bg-white/[0.03] text-zinc-400 hover:border-white/25 hover:text-white"
                  }`}
                >
                  {reg}
                </button>
              );
            })}
          </div>
        </div>

        {/* Realistic Natural Earth Geographic World Map */}
        <div className="glass-card relative mt-8 overflow-hidden rounded-3xl p-4 sm:p-6">
          <div className="relative aspect-[2/1] min-h-[280px] w-full overflow-hidden rounded-2xl border border-white/[0.08] bg-[#04060b]">
            <svg
              viewBox={REGION_VIEWBOX[region]}
              className="h-full w-full transition-all duration-500"
              role="img"
              aria-label="Realistic Natural Earth world map of 24 Formula 1 circuits"
            >
              <defs>
                <radialGradient id="oceanDepth" cx="50%" cy="48%" r="55%">
                  <stop offset="0%" stopColor="#0f172a" stopOpacity="0.85" />
                  <stop offset="70%" stopColor="#060913" stopOpacity="0.95" />
                  <stop offset="100%" stopColor="#030408" stopOpacity="1" />
                </radialGradient>
                <radialGradient id="accentAtmosphere" cx="50%" cy="50%" r="50%">
                  <stop
                    offset="0%"
                    stopColor={selectedTeam.accentColor}
                    stopOpacity="0.14"
                  />
                  <stop offset="100%" stopColor="#04060b" stopOpacity="0" />
                </radialGradient>
              </defs>

              {/* Natural Earth Sphere Ocean Boundary */}
              <path
                d={WORLD_MAP.spherePath}
                fill="url(#oceanDepth)"
                stroke="rgba(255,255,255,0.16)"
                strokeWidth="1.2"
              />
              <path d={WORLD_MAP.spherePath} fill="url(#accentAtmosphere)" />

              {/* Curved Latitude / Longitude Graticule */}
              <path
                d={WORLD_MAP.graticulePath}
                fill="none"
                stroke="rgba(255,255,255,0.06)"
                strokeWidth="0.55"
              />

              {/* Real 50m Natural Earth Country Landmasses & Borders */}
              <g
                fill="#181c26"
                stroke="rgba(255,255,255,0.16)"
                strokeWidth="0.45"
                strokeLinejoin="round"
              >
                {WORLD_MAP.countryPaths.map((country, idx) => (
                  <path key={`${country.id}-${idx}`} d={country.d} />
                ))}
              </g>

              {/* Geodesic Great-Circle Flight Arcs */}
              {WORLD_MAP.flightArcs.map((arcD, i) => (
                <path
                  key={`geo-arc-${i}`}
                  d={arcD}
                  fill="none"
                  stroke={selectedTeam.accentColor}
                  strokeOpacity="0.28"
                  strokeWidth={region === "All" ? "1.0" : "0.5"}
                  strokeDasharray="3 3"
                />
              ))}

              {/* Projected Circuit Pins + Country Name Labels */}
              {TRACKS_DATA.map((track) => {
                const pt = WORLD_MAP.trackPoints[track.id];
                if (!pt) return null;
                const [x, y] = pt;
                const isActive = track.id === activePreview.id;
                const inRegion =
                  region === "All" || getRegion(track.country) === region;
                const scale = region === "All" ? 1 : 0.45;
                const place = LABEL_PLACEMENT[track.id] ?? {
                  dx: 7,
                  dy: 3,
                  anchor: "start" as const,
                };
                // Keep global view clean by hiding secondary multi-race pins' labels unless zoomed or active
                const hideSecondaryLabelInAll =
                  region === "All" &&
                  !isActive &&
                  ["imola", "miami", "las-vegas", "spa", "lusail"].includes(
                    track.id
                  );

                return (
                  <g
                    key={track.id}
                    className="cursor-pointer"
                    opacity={inRegion ? 1 : 0.18}
                    onMouseEnter={() => setHoveredId(track.id)}
                    onClick={() => setSelectedTrack(track)}
                  >
                    {isActive && (
                      <>
                        <circle
                          cx={x}
                          cy={y}
                          r={16 * scale}
                          fill={selectedTeam.accentColor}
                          fillOpacity="0.25"
                        />
                        <circle
                          cx={x}
                          cy={y}
                          r={9 * scale}
                          fill="none"
                          stroke={selectedTeam.accentColor}
                          strokeWidth={1.3 * scale}
                        />
                      </>
                    )}
                    <circle
                      cx={x}
                      cy={y}
                      r={(isActive ? 5.2 : 3.6) * scale}
                      fill={isActive ? selectedTeam.accentColor : "#ffffff"}
                      stroke="#04060b"
                      strokeWidth={1.2 * scale}
                    />
                    {inRegion && !hideSecondaryLabelInAll && (
                      <text
                        x={x + place.dx * scale}
                        y={y + place.dy * scale}
                        textAnchor={place.anchor}
                        fontSize={(isActive ? 9.5 : 7.6) * scale}
                        fontWeight={isActive ? "700" : "600"}
                        fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
                        fill={isActive ? "#ffffff" : "#cbd5e1"}
                        stroke="#04060b"
                        strokeWidth={2.4 * scale}
                        paintOrder="stroke"
                      >
                        {region === "All" && !isActive
                          ? place.text?.startsWith("USA")
                            ? "USA"
                            : place.text?.startsWith("Italy")
                              ? "Italy"
                              : place.text ?? track.country
                          : place.text ?? track.country}
                      </text>
                    )}
                  </g>
                );
              })}
            </svg>

            {/* Floating Active Circuit Summary */}
            <div className="pointer-events-none absolute bottom-3 left-3 flex items-center gap-3 rounded-2xl border border-white/15 bg-black/85 px-4 py-2.5 backdrop-blur-md">
              <Compass
                className="h-5 w-5 shrink-0"
                style={{ color: selectedTeam.accentColor }}
              />
              <div>
                <p
                  className="font-mono text-[10px] uppercase tracking-wider"
                  style={{ color: selectedTeam.accentColor }}
                >
                  Round {activePreview.round} · {activePreview.city},{" "}
                  {activePreview.country}
                </p>
                <p className="font-display text-sm font-bold text-white">
                  {activePreview.circuitName}
                </p>
                <p className="font-mono text-[11px] text-zinc-400">
                  {activePreview.lengthKm} km · {activePreview.laps} laps ·{" "}
                  {activePreview.corners} corners · Record {activePreview.lapRecord}
                </p>
              </div>
            </div>

            <div className="pointer-events-none absolute right-3 top-3 hidden items-center gap-1.5 rounded-full border border-white/10 bg-black/75 px-3 py-1 font-mono text-[10px] text-zinc-300 backdrop-blur-md sm:inline-flex">
              <Globe2
                className="h-3 w-3"
                style={{ color: selectedTeam.accentColor }}
              />
              Natural Earth Globe · Click any circuit
            </div>
          </div>

          {/* Complete Host Country Pill Index */}
          <div className="mt-4 flex flex-wrap items-center gap-1.5">
            <span className="mr-1 font-mono text-[10px] uppercase tracking-wider text-zinc-500">
              Host Countries ({visibleTracks.length} Circuits):
            </span>
            {visibleTracks.map((t) => {
              const active = t.id === activePreview.id;
              return (
                <button
                  key={`pill-${t.id}`}
                  type="button"
                  onMouseEnter={() => setHoveredId(t.id)}
                  onClick={() => setSelectedTrack(t)}
                  style={
                    active
                      ? {
                          borderColor: selectedTeam.accentColor,
                          backgroundColor: `${selectedTeam.accentColor}22`,
                          color: "#ffffff",
                        }
                      : undefined
                  }
                  className="rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-0.5 font-mono text-[10px] text-zinc-400 transition hover:border-white/30 hover:text-white"
                >
                  {t.country} · {t.city}
                </button>
              );
            })}
          </div>
        </div>

        {/* Horizontal Carousel */}
        <div className="mt-8 flex snap-x snap-mandatory gap-4 overflow-x-auto pb-4 no-scrollbar">
          {visibleTracks.map((track) => {
            const isHighlighted = track.id === activePreview.id;
            return (
              <button
                key={track.id}
                type="button"
                onMouseEnter={() => setHoveredId(track.id)}
                onClick={() => setSelectedTrack(track)}
                style={
                  isHighlighted
                    ? { borderColor: `${selectedTeam.accentColor}99` }
                    : undefined
                }
                className="glass-card group flex w-[290px] shrink-0 snap-start flex-col justify-between rounded-3xl p-5 text-left transition hover:border-white/25 sm:w-[320px]"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span
                      className="font-mono text-[11px] uppercase tracking-wider"
                      style={{ color: selectedTeam.accentColor }}
                    >
                      R{String(track.round).padStart(2, "0")} · {track.country}
                    </span>
                    <span className="rounded-full border border-white/10 bg-white/[0.04] px-2 py-0.5 font-mono text-[10px] text-zinc-300">
                      {track.drsZones} DRS
                    </span>
                  </div>

                  <h3 className="mt-2 font-display text-lg font-bold text-white">
                    {track.name}
                  </h3>
                  <p className="truncate text-xs text-zinc-400">
                    {track.circuitName}
                  </p>

                  <div className="my-4 flex h-24 items-center justify-center rounded-2xl border border-white/[0.06] bg-black/40 p-3">
                    <svg
                      viewBox="0 0 100 85"
                      className="h-full w-full overflow-visible"
                      aria-hidden="true"
                    >
                      <path
                        d={track.svgPath}
                        fill="none"
                        stroke="rgba(255,255,255,0.16)"
                        strokeWidth="3.2"
                        strokeLinejoin="round"
                      />
                      <motion.path
                        d={track.svgPath}
                        fill="none"
                        stroke={selectedTeam.accentColor}
                        strokeWidth="2.5"
                        strokeLinejoin="round"
                        initial={
                          prefersReducedMotion ? false : { pathLength: 0.25 }
                        }
                        whileHover={
                          prefersReducedMotion ? undefined : { pathLength: 1 }
                        }
                        transition={{ duration: 0.85, ease: "easeInOut" }}
                      />
                    </svg>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2 border-t border-white/10 pt-3 font-mono text-[11px]">
                  <div>
                    <p className="text-[9px] uppercase text-zinc-500">Length</p>
                    <p className="text-zinc-200">{track.lengthKm} km</p>
                  </div>
                  <div>
                    <p className="text-[9px] uppercase text-zinc-500">Laps</p>
                    <p className="text-zinc-200">{track.laps}</p>
                  </div>
                  <div>
                    <p className="text-[9px] uppercase text-zinc-500">Corners</p>
                    <p className="text-zinc-200">{track.corners}</p>
                  </div>
                </div>

                <div className="mt-3 flex items-center justify-between text-[11px] text-zinc-400">
                  <span className="truncate">Record: {track.lapRecord}</span>
                  <span
                    className="shrink-0 font-mono"
                    style={{ color: selectedTeam.accentColor }}
                  >
                    Inspect →
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Circuit Detail Modal */}
      <AnimatePresence>
        {selectedTrack && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[80] flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
            onClick={() => setSelectedTrack(null)}
          >
            <motion.div
              initial={prefersReducedMotion ? false : { scale: 0.95, y: 12 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="glass-card relative max-h-[88vh] w-full max-w-2xl overflow-y-auto rounded-3xl p-6 sm:p-8"
            >
              <button
                type="button"
                onClick={() => setSelectedTrack(null)}
                aria-label="Close track details"
                className="absolute right-5 top-5 rounded-full border border-white/10 p-2 text-zinc-400 transition hover:border-white/30 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>

              <div
                className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider"
                style={{ color: selectedTeam.accentColor }}
              >
                <MapPin className="h-3.5 w-3.5" />
                Round {selectedTrack.round} · {selectedTrack.city},{" "}
                {selectedTrack.country}
              </div>
              <h3 className="mt-2 font-display text-2xl font-bold text-white sm:text-3xl">
                {selectedTrack.circuitName}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-zinc-300">
                {selectedTrack.history}
              </p>

              <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {[
                  { k: "Length", v: `${selectedTrack.lengthKm} km` },
                  { k: "Laps", v: `${selectedTrack.laps}` },
                  { k: "Lap Record", v: selectedTrack.lapRecord },
                  { k: "Most Wins", v: selectedTrack.mostWins },
                ].map((stat) => (
                  <div
                    key={stat.k}
                    className="rounded-2xl border border-white/10 bg-white/[0.03] p-3"
                  >
                    <p className="font-mono text-[10px] uppercase text-zinc-400">
                      {stat.k}
                    </p>
                    <p className="mt-1 font-display text-sm font-semibold text-white">
                      {stat.v}
                    </p>
                  </div>
                ))}
              </div>

              <div className="mt-5 space-y-2">
                <p className="font-mono text-[11px] uppercase tracking-wider text-zinc-400">
                  Sector Breakdown
                </p>
                {selectedTrack.sectors.map((sec) => (
                  <div
                    key={sec}
                    className="rounded-xl border border-white/[0.07] bg-white/[0.02] px-3.5 py-2 text-xs text-zinc-200"
                  >
                    {sec}
                  </div>
                ))}
              </div>

              <div className="mt-5 flex flex-wrap gap-2">
                {selectedTrack.famousCorners.map((c) => (
                  <span
                    key={c}
                    className="rounded-full border px-3 py-1 font-mono text-[11px] text-zinc-200"
                    style={{
                      borderColor: `${selectedTeam.accentColor}44`,
                      backgroundColor: `${selectedTeam.accentColor}15`,
                    }}
                  >
                    {c}
                  </span>
                ))}
              </div>

              <div className="mt-6 border-t border-white/10 pt-4">
                <p className="flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-zinc-400">
                  <Trophy
                    className="h-3.5 w-3.5"
                    style={{ color: selectedTeam.accentColor }}
                  />
                  Recent Winners
                </p>
                <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-3">
                  {selectedTrack.pastWinners.map((w) => (
                    <div
                      key={`${w.year}-${w.driver}`}
                      className="rounded-xl border border-white/10 bg-white/[0.03] p-2.5 text-xs"
                    >
                      <span
                        className="font-mono"
                        style={{ color: selectedTeam.accentColor }}
                      >
                        {w.year}
                      </span>
                      <p className="font-semibold text-white">{w.driver}</p>
                      <p className="text-[11px] text-zinc-400">{w.team}</p>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
