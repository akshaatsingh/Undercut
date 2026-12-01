"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { AnimatePresence, motion } from "framer-motion";
import { Award, X } from "lucide-react";
import { DRIVERS_DATA } from "@/lib/data";
import { useScrollContext } from "@/components/layout/ScrollProvider";
import { useTeamTheme } from "@/components/layout/TeamThemeContext";
import {
  SocialLinkPill,
  SocialPlatformIcon,
} from "@/components/ui/SocialPlatformIcon";
import type { DriverSpec } from "@/types/f1";

gsap.registerPlugin(ScrollTrigger);

export function DriversSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const [selectedDriver, setSelectedDriver] = useState<DriverSpec | null>(null);
  const { prefersReducedMotion, setActiveSectionId } = useScrollContext();
  const { setInstagramTarget } = useTeamTheme();

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: el,
        start: "top 60%",
        end: "bottom 40%",
        onEnter: () => setActiveSectionId("drivers"),
        onEnterBack: () => setActiveSectionId("drivers"),
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [setActiveSectionId]);

  const openDriverInstagram = (driver: DriverSpec) => {
    const ig = driver.socials.find((s) => s.platform === "instagram");
    setInstagramTarget({
      name: driver.name,
      role: `Race Driver #${driver.number}`,
      teamName: driver.teamName,
      accentColor: driver.teamColor,
      bio: `${driver.nationality} Formula 1 driver · ${driver.titles} Titles · ${driver.wins} Wins · ${driver.podiums} Podiums · ${driver.poles} Poles.`,
      image: driver.image ?? `/images/portraits/${driver.id}.svg`,
      handle: ig?.handle,
      url: ig?.url,
      todo: ig?.todo,
    });
  };

  return (
    <section
      id="drivers"
      ref={sectionRef}
      aria-label="Formula 1 Drivers Grid"
      className="relative border-t border-white/10 bg-[#050505] py-24 sm:py-32"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div>
          <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[var(--accent-f1)]">
            The 20-Driver Grid
          </span>
          <h2 className="mt-2 font-display text-3xl font-bold tracking-[-0.03em] text-white sm:text-5xl">
            Every Driver on the Grid.
          </h2>
          <p className="mt-3 max-w-2xl text-sm text-zinc-400 sm:text-base">
            Click any driver for career stats, helmet palette, and teammate
            comparison—or tap their Instagram badge to view their official page.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {DRIVERS_DATA.map((driver) => {
            const ig = driver.socials.find((s) => s.platform === "instagram");
            return (
              <div
                key={driver.id}
                className="glass-card group flex flex-col justify-between rounded-3xl p-5 text-left transition hover:-translate-y-1 hover:border-white/25"
              >
                <button
                  type="button"
                  onClick={() => setSelectedDriver(driver)}
                  className="text-left"
                >
                  <div className="flex items-start justify-between gap-2">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={driver.image ?? `/images/portraits/${driver.id}.svg`}
                      alt={`${driver.name} portrait`}
                      className="h-16 w-14 rounded-2xl border border-white/15 object-cover object-top"
                    />
                    <span
                      className="font-display text-3xl font-extrabold tracking-tighter opacity-90"
                      style={{ color: driver.teamColor }}
                    >
                      #{driver.number}
                    </span>
                  </div>

                  <div className="mt-4">
                    <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-wider text-zinc-400">
                      <span>{driver.flag}</span>
                      <span>{driver.nationality}</span>
                      <span>· Age {driver.age}</span>
                    </div>
                    <h3 className="mt-1 font-display text-lg font-bold text-white">
                      {driver.name}
                    </h3>
                    <p
                      className="text-xs font-medium"
                      style={{ color: driver.teamColor }}
                    >
                      {driver.teamName}
                    </p>
                  </div>
                </button>

                <div className="mt-4 space-y-3 border-t border-white/10 pt-3">
                  <div className="grid grid-cols-4 gap-1.5 font-mono text-[11px]">
                    <div>
                      <p className="text-[9px] text-zinc-500">TITLES</p>
                      <p className="font-semibold text-white">{driver.titles}</p>
                    </div>
                    <div>
                      <p className="text-[9px] text-zinc-500">WINS</p>
                      <p className="font-semibold text-white">{driver.wins}</p>
                    </div>
                    <div>
                      <p className="text-[9px] text-zinc-500">PODS</p>
                      <p className="font-semibold text-white">
                        {driver.podiums}
                      </p>
                    </div>
                    <div>
                      <p className="text-[9px] text-zinc-500">POLES</p>
                      <p className="font-semibold text-white">{driver.poles}</p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => openDriverInstagram(driver)}
                      className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.04] px-3 py-1 font-mono text-[10px] text-zinc-200 transition hover:border-white/35 hover:text-white"
                    >
                      <SocialPlatformIcon platform="instagram" />
                      <span>{ig?.handle ?? "Instagram"}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedDriver(driver)}
                      className="font-mono text-[10px] text-zinc-400 hover:text-white"
                    >
                      Profile →
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Driver Profile Modal */}
      <AnimatePresence>
        {selectedDriver && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[90] flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
            onClick={() => setSelectedDriver(null)}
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
                onClick={() => setSelectedDriver(null)}
                aria-label="Close driver profile"
                className="absolute right-5 top-5 rounded-full border border-white/10 p-2 text-zinc-400 transition hover:border-white/30 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="flex flex-wrap items-center justify-between gap-4 pr-10">
                <div className="flex items-center gap-4">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={selectedDriver.image ?? `/images/portraits/${selectedDriver.id}.svg`}
                    alt={`${selectedDriver.name} portrait`}
                    className="h-20 w-16 rounded-2xl border border-white/15 object-cover object-top"
                  />
                  <div>
                    <p className="font-mono text-xs uppercase tracking-wider text-zinc-400">
                      #{selectedDriver.number} · {selectedDriver.teamName} ·{" "}
                      {selectedDriver.nationality}
                    </p>
                    <h3 className="font-display text-2xl font-bold text-white sm:text-3xl">
                      {selectedDriver.name}
                    </h3>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => openDriverInstagram(selectedDriver)}
                  style={{ backgroundColor: selectedDriver.teamColor }}
                  className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 font-mono text-xs font-semibold text-white transition hover:opacity-90"
                >
                  <SocialPlatformIcon platform="instagram" />
                  <span>Instagram Page</span>
                </button>
              </div>

              <div className="mt-5 flex items-center justify-between rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3">
                <span className="font-mono text-xs uppercase tracking-wider text-zinc-400">
                  Signature Helmet Livery Palette
                </span>
                <div className="flex items-center gap-2">
                  {selectedDriver.helmetColors.map((hex, i) => (
                    <span
                      key={i}
                      className="h-5 w-8 rounded-full border border-white/20"
                      style={{ backgroundColor: hex }}
                    />
                  ))}
                </div>
              </div>

              <div className="mt-5 grid grid-cols-4 gap-2.5">
                {[
                  { k: "Titles", v: selectedDriver.titles },
                  { k: "Wins", v: selectedDriver.wins },
                  { k: "Podiums", v: selectedDriver.podiums },
                  { k: "Poles", v: selectedDriver.poles },
                ].map((s) => (
                  <div
                    key={s.k}
                    className="rounded-2xl border border-white/10 bg-white/[0.03] p-3 text-center"
                  >
                    <p className="font-mono text-[10px] uppercase text-zinc-400">
                      {s.k}
                    </p>
                    <p className="mt-1 font-display text-xl font-bold text-white">
                      {s.v}
                    </p>
                  </div>
                ))}
              </div>

              <div className="mt-5 rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                <div className="flex items-center justify-between text-xs">
                    <span className="flex items-center gap-1.5 font-mono uppercase tracking-wider text-zinc-400">
                      <Award className="h-3.5 w-3.5 text-[var(--accent-f1)]" />
                      vs Teammate ({selectedDriver.teammateName})
                    </span>
                  <span className="font-mono text-white">
                    {selectedDriver.teammateComparison.pointsSharePct}% team
                    points share
                  </span>
                </div>
                <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${selectedDriver.teammateComparison.pointsSharePct}%`,
                      backgroundColor: selectedDriver.teamColor,
                    }}
                  />
                </div>
                <div className="mt-2 flex justify-between font-mono text-[11px] text-zinc-300">
                  <span>
                    Quali Delta: {selectedDriver.teammateComparison.qualiEdge}
                  </span>
                  <span>
                    Race Pace: {selectedDriver.teammateComparison.racePaceEdge}
                  </span>
                </div>
              </div>

              <div className="mt-5 space-y-2">
                <p className="font-mono text-[11px] uppercase tracking-wider text-zinc-400">
                  Career Timeline
                </p>
                {selectedDriver.careerTimeline.map((step) => (
                  <div
                    key={step.years}
                    className="rounded-xl border border-white/[0.07] bg-white/[0.02] px-3.5 py-2.5 text-xs"
                  >
                    <span className="font-mono text-[var(--accent-f1)]">
                      {step.years}
                    </span>{" "}
                    <strong className="text-white">· {step.team}</strong>
                    <p className="mt-0.5 text-zinc-400">{step.note}</p>
                  </div>
                ))}
              </div>

              <div className="mt-6 flex flex-wrap gap-2 border-t border-white/10 pt-4">
                {selectedDriver.socials.map((s, idx) => (
                  <SocialLinkPill key={`${s.platform}-${idx}`} link={s} />
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
