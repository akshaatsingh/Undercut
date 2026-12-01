"use client";

import { useMemo, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import {
  ArrowUpRight,
  Award,
  Building2,
  Cpu,
  History,
  Search,
  Shield,
  Trophy,
  Users,
  X,
} from "lucide-react";
import { TEAMS_DATA } from "@/lib/data";
import { useTeamTheme } from "@/components/layout/TeamThemeContext";
import { SocialPlatformIcon } from "@/components/ui/SocialPlatformIcon";
import type { TeamPerson } from "@/types/f1";

const TeamCarCanvas = dynamic(
  () =>
    import("@/components/three/TeamCarCanvas").then((mod) => mod.TeamCarCanvas),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[280px] w-full items-center justify-center rounded-3xl border border-white/10 bg-[#07070a] sm:h-[340px]">
        <div className="h-9 w-9 animate-spin rounded-full border-2 border-white/10 border-t-[var(--accent-f1)]" />
      </div>
    ),
  }
);

export function TeamDossierSection() {
  const { selectedTeam, selectedTeamId, setSelectedTeamId, setInstagramTarget } =
    useTeamTheme();
  const [query, setQuery] = useState("");

  const filteredTeams = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return TEAMS_DATA;
    return TEAMS_DATA.filter(
      (team) =>
        team.name.toLowerCase().includes(q) ||
        team.fullName.toLowerCase().includes(q) ||
        team.base.toLowerCase().includes(q) ||
        team.powerUnit.toLowerCase().includes(q) ||
        team.personnel.some(
          (person) =>
            person.name.toLowerCase().includes(q) ||
            person.role.toLowerCase().includes(q)
        )
    );
  }, [query]);

  const teamIg = selectedTeam.socials.find((s) => s.platform === "instagram");

  const openTeamInstagram = () => {
    setInstagramTarget({
      name: selectedTeam.fullName,
      role: `Formula 1 Constructor · ${selectedTeam.base}`,
      teamName: selectedTeam.name,
      accentColor: selectedTeam.accentColor,
      bio: selectedTeam.history,
      handle: teamIg?.handle,
      url: teamIg?.url,
      todo: teamIg?.todo,
    });
  };

  const openPersonInstagram = (person: TeamPerson) => {
    setInstagramTarget({
      name: person.name,
      role: person.role,
      teamName: selectedTeam.fullName,
      accentColor: selectedTeam.accentColor,
      bio: person.bio,
      image: person.image,
      handle: person.instagramHandle,
      url: person.instagramUrl,
      todo: person.instagramTodo,
    });
  };

  return (
    <section
      id="team-dossier"
      className="relative min-h-screen overflow-hidden bg-[#050505] py-10 pb-24 sm:py-12 sm:pb-28"
    >
      {/* Ambient constructor glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed left-1/2 top-24 h-[520px] w-[520px] -translate-x-1/2 rounded-full opacity-15 blur-[160px]"
        style={{ backgroundColor: selectedTeam.accentColor }}
      />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6">
        {/* Header + Search */}
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p
              className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.22em]"
              style={{ color: selectedTeam.accentColor }}
            >
              <Shield className="h-3.5 w-3.5" />
              Constructor &amp; Paddock Dossier · All 10 F1 Teams
            </p>
            <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-white sm:text-5xl">
              {selectedTeam.fullName}
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-zinc-400 sm:text-base">
              Inspect every constructor&apos;s 3D race car, leadership roster,
              drivers, engineers, championship titles, and factory heritage in
              one workspace.
            </p>
          </div>

          <div className="relative w-full lg:max-w-sm">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search team, driver, principal, engineer..."
              className="w-full rounded-full border border-white/15 bg-white/[0.04] py-2.5 pl-10 pr-9 text-sm text-white placeholder:text-zinc-500 focus:border-white/35 focus:outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Clear dossier search"
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-zinc-400 transition hover:text-white"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* 10-Team Selector Bar */}
        <div className="mt-7 flex flex-wrap gap-2">
          {filteredTeams.length === 0 ? (
            <p className="text-xs text-zinc-400">
              No constructor or personnel matched &ldquo;{query}&rdquo;.
            </p>
          ) : (
            filteredTeams.map((team) => {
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
                  className={`flex items-center gap-2 rounded-full border px-3.5 py-2 font-mono text-xs transition ${
                    active
                      ? "font-semibold text-white"
                      : "border-white/10 bg-white/[0.03] text-zinc-400 hover:border-white/25 hover:text-white"
                  }`}
                >
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: team.accentColor }}
                  />
                  <span>{team.name}</span>
                </button>
              );
            })
          )}
        </div>

        {/* Top Split: 3D Livery Preview + Constructor Banner */}
        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <TeamCarCanvas
              team={selectedTeam}
              heightClassName="h-[280px] sm:h-[340px] lg:h-[380px]"
            />
          </div>

          <div
            className="flex flex-col justify-between rounded-3xl border p-6 lg:col-span-5"
            style={{
              borderColor: `${selectedTeam.accentColor}55`,
              background: `linear-gradient(145deg, ${selectedTeam.accentColor}1E 0%, rgba(16,16,20,0.95) 75%)`,
            }}
          >
            <div>
              <span
                className="font-mono text-xs uppercase tracking-wider"
                style={{ color: selectedTeam.accentColor }}
              >
                Est. {selectedTeam.foundedYear} ·{" "}
                {selectedTeam.championships} Constructors&apos; Titles
              </span>
              <h2 className="mt-1.5 font-display text-2xl font-bold text-white sm:text-3xl">
                {selectedTeam.fullName}
              </h2>

              <div className="mt-4 space-y-2.5 text-sm text-zinc-300">
                <div className="flex items-center gap-2">
                  <Building2
                    className="h-4 w-4 shrink-0"
                    style={{ color: selectedTeam.accentColor }}
                  />
                  <span>
                    <strong className="text-white">HQ:</strong>{" "}
                    {selectedTeam.base}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Cpu
                    className="h-4 w-4 shrink-0"
                    style={{ color: selectedTeam.accentColor }}
                  />
                  <span>
                    <strong className="text-white">Power Unit:</strong>{" "}
                    {selectedTeam.powerUnit}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Trophy
                    className="h-4 w-4 shrink-0"
                    style={{ color: selectedTeam.accentColor }}
                  />
                  <span>
                    <strong className="text-white">Titles:</strong>{" "}
                    {selectedTeam.championships} World Constructors&apos;
                    Championships
                  </span>
                </div>
              </div>

              <div className="mt-5 rounded-2xl border border-white/10 bg-black/35 p-4">
                <p className="flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-zinc-400">
                  <History
                    className="h-3.5 w-3.5"
                    style={{ color: selectedTeam.accentColor }}
                  />
                  Heritage &amp; History
                </p>
                <p className="mt-2 text-xs leading-relaxed text-zinc-300 sm:text-sm">
                  {selectedTeam.history}
                </p>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={openTeamInstagram}
                style={{ backgroundColor: selectedTeam.accentColor }}
                className="inline-flex items-center gap-1.5 rounded-full px-4 py-2 font-mono text-xs font-semibold text-white transition hover:opacity-90"
              >
                <SocialPlatformIcon platform="instagram" />
                <span>{teamIg?.handle ?? "Instagram"}</span>
              </button>

              <Link
                href={`/teams/${selectedTeam.id}`}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-black/50 px-4 py-2 font-mono text-xs text-white transition hover:bg-white/15"
              >
                Standalone Team Page
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>

        {/* Personnel Grid */}
        <div className="mt-8 rounded-3xl border border-white/10 bg-white/[0.025] p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-zinc-300">
              <Users
                className="h-4 w-4"
                style={{ color: selectedTeam.accentColor }}
              />
              Drivers, Principals &amp; Engineers ({selectedTeam.personnel.length})
            </h3>
            <span className="font-mono text-[11px] text-zinc-500">
              Click any card for Instagram dossier
            </span>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
            {selectedTeam.personnel.map((person) => (
              <button
                key={person.id}
                type="button"
                onClick={() => openPersonInstagram(person)}
                className="flex items-start gap-3.5 rounded-2xl border border-white/[0.08] bg-black/40 p-3.5 text-left transition hover:border-white/30 hover:bg-white/[0.06]"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={person.image}
                  alt={`${person.name} portrait`}
                  className="h-16 w-14 shrink-0 rounded-xl border border-white/15 object-cover object-top"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-bold text-white">
                    {person.name}
                  </p>
                  <p className="truncate text-xs text-zinc-400">{person.role}</p>
                  <p className="mt-1.5 line-clamp-2 text-[11px] leading-relaxed text-zinc-500">
                    {person.bio}
                  </p>
                  <p
                    className="mt-2 inline-flex items-center gap-1 font-mono text-[11px]"
                    style={{ color: selectedTeam.accentColor }}
                  >
                    <SocialPlatformIcon platform="instagram" />
                    <span>{person.instagramHandle ?? "Insta Preview"}</span>
                  </p>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Championship Titles Won */}
        <div className="mt-6 rounded-3xl border border-white/10 bg-white/[0.025] p-6">
          <h3 className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-zinc-300">
            <Trophy
              className="h-4 w-4"
              style={{ color: selectedTeam.accentColor }}
            />
            Championship Titles Won ({selectedTeam.titlesWon.length} Highlights)
          </h3>

          {selectedTeam.titlesWon.length === 0 ? (
            <p className="mt-3 text-sm text-zinc-400">
              No Constructors&apos; or Drivers&apos; World Championships won yet
              under this constructor identity.
            </p>
          ) : (
            <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
              {selectedTeam.titlesWon.map((t) => (
                <div
                  key={`${t.year}-${t.chassis}`}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-white/[0.08] bg-black/40 px-4 py-3 text-xs sm:text-sm"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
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
                    <p className="mt-1 truncate text-xs text-zinc-400">
                      Chassis: {t.chassis} · Clinched at {t.clinchedAt}
                    </p>
                  </div>
                  <span className="inline-flex shrink-0 items-center gap-1 font-mono text-xs text-zinc-200">
                    <Award className="h-3.5 w-3.5 text-amber-400" />
                    {t.wins}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
