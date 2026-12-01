"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import {
  ArrowLeft,
  Award,
  Building2,
  Cpu,
  Trophy,
  Users,
  Wrench,
} from "lucide-react";
import { useTeamTheme } from "@/components/layout/TeamThemeContext";
import { SocialPlatformIcon } from "@/components/ui/SocialPlatformIcon";
import type { TeamPerson, TeamSpec } from "@/types/f1";

const TeamCarCanvas = dynamic(
  () =>
    import("@/components/three/TeamCarCanvas").then((mod) => mod.TeamCarCanvas),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[320px] w-full items-center justify-center rounded-3xl border border-white/10 bg-[#07070a]">
        <div className="h-9 w-9 animate-spin rounded-full border-2 border-white/10 border-t-[var(--accent-f1)]" />
      </div>
    ),
  }
);

export function TeamDetailClient({ team }: { team: TeamSpec }) {
  const { setInstagramTarget, setSelectedTeamId } = useTeamTheme();

  const teamIg = team.socials.find((s) => s.platform === "instagram");

  const openPersonInstagram = (person: TeamPerson) => {
    setInstagramTarget({
      name: person.name,
      role: person.role,
      teamName: team.fullName,
      accentColor: team.accentColor,
      bio: person.bio,
      image: person.image,
      handle: person.instagramHandle,
      url: person.instagramUrl,
      todo: person.instagramTodo,
    });
  };

  const openTeamInstagram = () => {
    setInstagramTarget({
      name: team.fullName,
      role: `Formula 1 Constructor · ${team.base}`,
      teamName: team.name,
      accentColor: team.accentColor,
      bio: team.history,
      handle: teamIg?.handle,
      url: teamIg?.url,
      todo: teamIg?.todo,
    });
  };

  return (
    <div className="min-h-screen bg-[#050505] pt-24 pb-20">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed left-1/2 top-24 h-[520px] w-[520px] -translate-x-1/2 rounded-full opacity-20 blur-[150px]"
        style={{ backgroundColor: team.accentColor }}
      />

      <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/#teams"
            className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-4 py-2 font-mono text-xs text-zinc-200 transition hover:border-white/35 hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to PITWALL Constructors
          </Link>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setSelectedTeamId(team.id)}
              className="rounded-full border border-white/15 bg-white/[0.04] px-4 py-2 font-mono text-xs text-zinc-200 transition hover:bg-white/15"
            >
              Sync Site Theme to {team.name}
            </button>
            <button
              type="button"
              onClick={openTeamInstagram}
              style={{ backgroundColor: team.accentColor }}
              className="inline-flex items-center gap-2 rounded-full px-4 py-2 font-mono text-xs font-semibold text-white transition hover:opacity-90"
            >
              <SocialPlatformIcon platform="instagram" />
              <span>{teamIg?.handle ?? "Team Instagram"}</span>
            </button>
          </div>
        </div>

        {/* Real 3D F1 Car Viewer in Team Livery */}
        <div className="mt-6">
          <TeamCarCanvas team={team} heightClassName="h-[320px] sm:h-[400px]" />
        </div>

        {/* Team Overview Card */}
        <div
          className="glass-card mt-6 overflow-hidden rounded-3xl p-6 sm:p-10"
          style={{ borderColor: `${team.accentColor}55` }}
        >
          <span
            className="font-mono text-xs uppercase tracking-[0.22em]"
            style={{ color: team.accentColor }}
          >
            Constructor Information · Est. {team.foundedYear}
          </span>
          <button
            type="button"
            onClick={openTeamInstagram}
            className="mt-2 block text-left font-display text-3xl font-bold tracking-tight text-white transition hover:opacity-85 sm:text-5xl"
          >
            {team.fullName}
          </button>
          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-zinc-300 sm:text-base">
            {team.history}
          </p>

          <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
              <div
                className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider"
                style={{ color: team.accentColor }}
              >
                <Building2 className="h-3.5 w-3.5" />
                Headquarters &amp; Principal
              </div>
              <p className="mt-2 font-display text-base font-bold text-white">
                {team.base}
              </p>
              <p className="text-xs text-zinc-400">{team.principal}</p>
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
              <div
                className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider"
                style={{ color: team.accentColor }}
              >
                <Cpu className="h-3.5 w-3.5" />
                Power Unit Partner
              </div>
              <p className="mt-2 font-display text-base font-bold text-white">
                {team.powerUnit}
              </p>
              <p className="text-xs text-zinc-400">{team.liveryNote}</p>
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
              <div
                className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider"
                style={{ color: team.accentColor }}
              >
                <Trophy className="h-3.5 w-3.5" />
                Constructors&apos; Titles
              </div>
              <p className="mt-2 font-display text-3xl font-bold text-white">
                {team.championships}
              </p>
              <p className="text-xs text-zinc-400">World Championships</p>
            </div>
          </div>
        </div>

        {/* All Team Personnel (Drivers, Leadership, Technical Heads & Engineers) */}
        <div className="mt-8">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span
                className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.2em]"
                style={{ color: team.accentColor }}
              >
                <Users className="h-3.5 w-3.5" />
                Team Personnel Directory
              </span>
              <h2 className="mt-1 font-display text-2xl font-bold text-white sm:text-3xl">
                Drivers, Leadership &amp; Engineers
              </h2>
            </div>
            <p className="font-mono text-xs text-zinc-400">
              Click any person to view their Instagram profile
            </p>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {team.personnel.map((person) => (
              <button
                key={person.id}
                type="button"
                onClick={() => openPersonInstagram(person)}
                className="glass-card group flex flex-col justify-between rounded-3xl p-4 text-left transition hover:-translate-y-1 hover:border-white/30"
              >
                <div className="flex items-start gap-4">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={person.image}
                    alt={`${person.name} portrait`}
                    className="h-24 w-20 shrink-0 rounded-2xl border border-white/15 object-cover object-top"
                  />
                  <div className="min-w-0 flex-1">
                    <span
                      className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-mono text-[9px] uppercase tracking-wider text-white"
                      style={{ backgroundColor: `${team.accentColor}33`, color: team.accentColor }}
                    >
                      {person.category === "Engineer" && (
                        <Wrench className="h-2.5 w-2.5" />
                      )}
                      {person.category}
                    </span>
                    <h3 className="mt-1.5 font-display text-base font-bold text-white group-hover:underline">
                      {person.name}
                    </h3>
                    <p className="text-xs font-medium text-zinc-300">
                      {person.role}
                    </p>
                    <p className="mt-0.5 font-mono text-[10px] text-zinc-500">
                      {person.nationality}
                    </p>
                  </div>
                </div>

                <p className="mt-3 text-xs leading-relaxed text-zinc-400">
                  {person.bio}
                </p>

                <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3 font-mono text-[11px]">
                  <span className="inline-flex items-center gap-1.5 text-zinc-300">
                    <SocialPlatformIcon platform="instagram" />
                    {person.instagramHandle ?? "Instagram Preview (TODO)"}
                  </span>
                  <span style={{ color: team.accentColor }}>Open IG →</span>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Championship Titles Won */}
        {team.titlesWon.length > 0 && (
          <div className="glass-card mt-8 rounded-3xl p-6 sm:p-8">
            <h2 className="flex items-center gap-2 font-display text-2xl font-bold text-white">
              <Trophy className="h-5 w-5" style={{ color: team.accentColor }} />
              Championship Titles Won
            </h2>
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {team.titlesWon.map((t) => (
                <div
                  key={`${t.year}-${t.chassis}`}
                  className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3 text-xs"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span
                        className="font-mono text-sm font-bold"
                        style={{ color: team.accentColor }}
                      >
                        {t.year}
                      </span>
                      <span className="rounded bg-white/10 px-2 py-0.5 font-mono text-[10px] text-zinc-200">
                        {t.category}
                      </span>
                      <strong className="text-white">{t.driver}</strong>
                    </div>
                    <p className="mt-1 text-zinc-400">
                      Chassis: {t.chassis} · Clinched at {t.clinchedAt}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1 font-mono text-zinc-200">
                    <Award className="h-3.5 w-3.5 text-amber-400" />
                    {t.wins}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
