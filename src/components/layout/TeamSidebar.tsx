"use client";

import { useMemo, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowUpRight,
  Award,
  Building2,
  Cpu,
  History,
  Search,
  Trophy,
  Users,
  X,
} from "lucide-react";
import { TEAMS_DATA } from "@/lib/data";
import { useTeamTheme } from "@/components/layout/TeamThemeContext";
import { useScrollContext } from "@/components/layout/ScrollProvider";
import { SocialPlatformIcon } from "@/components/ui/SocialPlatformIcon";
import type { TeamPerson } from "@/types/f1";

const TeamCarCanvas = dynamic(
  () =>
    import("@/components/three/TeamCarCanvas").then((mod) => mod.TeamCarCanvas),
  { ssr: false }
);

export function TeamSidebar() {
  const {
    selectedTeam,
    selectedTeamId,
    setSelectedTeamId,
    sidebarOpen,
    setSidebarOpen,
    setInstagramTarget,
  } = useTeamTheme();
  const { prefersReducedMotion } = useScrollContext();
  const [query, setQuery] = useState("");

  const filteredTeams = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return TEAMS_DATA;
    return TEAMS_DATA.filter(
      (t) =>
        t.name.toLowerCase().includes(q) ||
        t.fullName.toLowerCase().includes(q) ||
        t.personnel.some(
          (p) =>
            p.name.toLowerCase().includes(q) || p.role.toLowerCase().includes(q)
        )
    );
  }, [query]);

  const teamIg = selectedTeam.socials.find((s) => s.platform === "instagram");

  const openPersonIg = (p: TeamPerson) => {
    setInstagramTarget({
      name: p.name,
      role: p.role,
      teamName: selectedTeam.fullName,
      accentColor: selectedTeam.accentColor,
      bio: p.bio,
      image: p.image,
      handle: p.instagramHandle,
      url: p.instagramUrl,
      todo: p.instagramTodo,
    });
  };

  return (
    <AnimatePresence>
      {sidebarOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSidebarOpen(false)}
            className="fixed inset-0 z-[75] bg-black/75 backdrop-blur-sm"
          />

          <motion.aside
            aria-label="Constructor Intelligence Sidebar"
            initial={prefersReducedMotion ? false : { x: "100%" }}
            animate={{ x: 0 }}
            exit={prefersReducedMotion ? undefined : { x: "100%" }}
            transition={{ type: "spring", stiffness: 320, damping: 32 }}
            className="fixed inset-y-0 right-0 z-[80] flex w-full max-w-2xl flex-col border-l border-white/15 bg-[#09090c] shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-white/10 px-5 py-4 sm:px-6">
              <div>
                <p
                  className="font-mono text-[10px] uppercase tracking-[0.22em]"
                  style={{ color: selectedTeam.accentColor }}
                >
                  Constructor &amp; Paddock Dossier
                </p>
                <h2 className="font-display text-lg font-bold text-white">
                  3D Car, Personnel, Engineers &amp; Titles
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                aria-label="Close constructor sidebar"
                className="rounded-full border border-white/15 p-2 text-zinc-400 transition hover:border-white/35 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Search & Team Switcher */}
            <div className="border-b border-white/10 px-5 py-3.5 sm:px-6">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-500" />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search team, driver, principal, or engineer..."
                  className="w-full rounded-full border border-white/10 bg-white/[0.04] py-2 pl-9 pr-4 text-xs text-white placeholder:text-zinc-500 focus:border-white/30 focus:outline-none"
                />
              </div>

              <div className="mt-3 flex gap-1.5 overflow-x-auto pb-1 no-scrollbar">
                {filteredTeams.map((team) => {
                  const active = team.id === selectedTeamId;
                  return (
                    <button
                      key={team.id}
                      type="button"
                      onClick={() => setSelectedTeamId(team.id)}
                      style={
                        active
                          ? {
                              borderColor: team.accentColor,
                              backgroundColor: `${team.accentColor}22`,
                            }
                          : undefined
                      }
                      className={`flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-[11px] transition ${
                        active
                          ? "font-semibold text-white"
                          : "border-white/10 bg-white/[0.03] text-zinc-400 hover:text-white"
                      }`}
                    >
                      <span
                        className="h-2 w-2 rounded-full"
                        style={{ backgroundColor: team.accentColor }}
                      />
                      {team.name}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Content */}
            <div className="flex-1 space-y-5 overflow-y-auto px-5 py-5 sm:px-6">
              {/* Real 3D Car Livery Preview */}
              <TeamCarCanvas
                team={selectedTeam}
                heightClassName="h-[210px] sm:h-[230px]"
              />

              {/* Team Banner */}
              <div
                className="relative overflow-hidden rounded-3xl border p-5"
                style={{
                  borderColor: `${selectedTeam.accentColor}55`,
                  background: `linear-gradient(135deg, ${selectedTeam.accentColor}1E 0%, rgba(16,16,20,0.95) 75%)`,
                }}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <span
                      className="font-mono text-[11px] uppercase tracking-wider"
                      style={{ color: selectedTeam.accentColor }}
                    >
                      Est. {selectedTeam.foundedYear} ·{" "}
                      {selectedTeam.championships} Constructors&apos; Titles
                    </span>
                    <h3 className="mt-1 font-display text-2xl font-bold text-white">
                      {selectedTeam.fullName}
                    </h3>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setInstagramTarget({
                          name: selectedTeam.fullName,
                          role: `Formula 1 Constructor · ${selectedTeam.base}`,
                          teamName: selectedTeam.name,
                          accentColor: selectedTeam.accentColor,
                          bio: selectedTeam.history,
                          handle: teamIg?.handle,
                          url: teamIg?.url,
                          todo: teamIg?.todo,
                        })
                      }
                      style={{ backgroundColor: selectedTeam.accentColor }}
                      className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 font-mono text-[11px] font-semibold text-white transition hover:opacity-90"
                    >
                      <SocialPlatformIcon platform="instagram" />
                      <span>{teamIg?.handle ?? "Instagram"}</span>
                    </button>

                    <Link
                      href={`/teams/${selectedTeam.id}`}
                      onClick={() => setSidebarOpen(false)}
                      className="inline-flex items-center gap-1 rounded-full border border-white/20 bg-black/50 px-3 py-1.5 font-mono text-[11px] text-white transition hover:bg-white/15"
                    >
                      Info Page
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-zinc-300">
                  <span className="inline-flex items-center gap-1">
                    <Building2 className="h-3.5 w-3.5 opacity-70" />
                    {selectedTeam.base}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Cpu className="h-3.5 w-3.5 opacity-70" />
                    {selectedTeam.powerUnit}
                  </span>
                </div>
              </div>

              {/* Team Personnel with Images & Click-to-Instagram */}
              <div className="rounded-3xl border border-white/10 bg-white/[0.025] p-5">
                <div className="flex items-center justify-between gap-2">
                  <h4 className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-zinc-300">
                    <Users
                      className="h-3.5 w-3.5"
                      style={{ color: selectedTeam.accentColor }}
                    />
                    Drivers, Principals &amp; Engineers
                  </h4>
                  <span className="font-mono text-[10px] text-zinc-500">
                    Click for Instagram
                  </span>
                </div>

                <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {selectedTeam.personnel.map((person) => (
                    <button
                      key={person.id}
                      type="button"
                      onClick={() => openPersonIg(person)}
                      className="flex items-center gap-3 rounded-2xl border border-white/[0.08] bg-black/35 p-2.5 text-left transition hover:border-white/30 hover:bg-white/[0.06]"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={person.image}
                        alt={`${person.name} portrait`}
                        className="h-14 w-12 shrink-0 rounded-xl border border-white/15 object-cover object-top"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-bold text-white">
                          {person.name}
                        </p>
                        <p className="truncate text-[10px] text-zinc-400">
                          {person.role}
                        </p>
                        <p
                          className="mt-1 inline-flex items-center gap-1 font-mono text-[10px]"
                          style={{ color: selectedTeam.accentColor }}
                        >
                          <SocialPlatformIcon platform="instagram" />
                          <span>
                            {person.instagramHandle ?? "Insta Preview"}
                          </span>
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Championship Titles Won */}
              <div className="rounded-3xl border border-white/10 bg-white/[0.025] p-5">
                <h4 className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-zinc-300">
                  <Trophy
                    className="h-3.5 w-3.5"
                    style={{ color: selectedTeam.accentColor }}
                  />
                  Championship Titles Won ({selectedTeam.titlesWon.length} Highlights)
                </h4>

                {selectedTeam.titlesWon.length === 0 ? (
                  <p className="mt-3 text-xs text-zinc-400">
                    No Constructors&apos; or Drivers&apos; World Championships
                    won yet under this constructor identity.
                  </p>
                ) : (
                  <div className="mt-3 space-y-2.5">
                    {selectedTeam.titlesWon.map((t) => (
                      <div
                        key={`${t.year}-${t.chassis}`}
                        className="flex items-center justify-between gap-3 rounded-2xl border border-white/[0.08] bg-black/35 px-3.5 py-2.5 text-xs"
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span
                              className="font-mono font-bold"
                              style={{ color: selectedTeam.accentColor }}
                            >
                              {t.year}
                            </span>
                            <span className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-[10px] text-zinc-200">
                              {t.category}
                            </span>
                            <span className="font-semibold text-white">
                              {t.driver}
                            </span>
                          </div>
                          <p className="mt-0.5 truncate text-[11px] text-zinc-400">
                            Chassis: {t.chassis} · Clinched at {t.clinchedAt}
                          </p>
                        </div>
                        <span className="inline-flex shrink-0 items-center gap-1 font-mono text-[11px] text-zinc-200">
                          <Award className="h-3 w-3 text-amber-400" />
                          {t.wins}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Team History */}
              <div className="rounded-3xl border border-white/10 bg-white/[0.025] p-5">
                <h4 className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-zinc-300">
                  <History
                    className="h-3.5 w-3.5"
                    style={{ color: selectedTeam.accentColor }}
                  />
                  Heritage &amp; History
                </h4>
                <p className="mt-2.5 text-xs leading-relaxed text-zinc-300 sm:text-sm">
                  {selectedTeam.history}
                </p>
              </div>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
