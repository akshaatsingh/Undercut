"use client";

import { useEffect, useRef } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUpRight, Building2 } from "lucide-react";
import { TEAMS_DATA } from "@/lib/data";
import { useScrollContext } from "@/components/layout/ScrollProvider";
import { useTeamTheme } from "@/components/layout/TeamThemeContext";
import {
  SocialLinkPill,
  SocialPlatformIcon,
} from "@/components/ui/SocialPlatformIcon";

gsap.registerPlugin(ScrollTrigger);

const TeamCarCanvas = dynamic(
  () =>
    import("@/components/three/TeamCarCanvas").then((mod) => mod.TeamCarCanvas),
  { ssr: false }
);

export function TeamsSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const { setActiveSectionId } = useScrollContext();
  const {
    openTeamInSidebar,
    selectedTeam,
    selectedTeamId,
    setSelectedTeamId,
    setInstagramTarget,
  } = useTeamTheme();

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: el,
        start: "top 60%",
        end: "bottom 40%",
        onEnter: () => setActiveSectionId("teams"),
        onEnterBack: () => setActiveSectionId("teams"),
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [setActiveSectionId]);

  return (
    <section
      id="teams"
      ref={sectionRef}
      aria-label="Formula 1 Constructors"
      className="relative border-t border-white/10 bg-[#050505] py-24 sm:py-32"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div>
            <span
              className="font-mono text-[11px] uppercase tracking-[0.2em]"
              style={{ color: selectedTeam.accentColor }}
            >
              The 10 Constructors
            </span>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-[-0.03em] text-white sm:text-5xl">
              Engineering Powerhouses.
            </h2>
            <p className="mt-3 max-w-2xl text-sm text-zinc-400 sm:text-base">
              Preview any constructor&apos;s real 3D F1 car livery, open their
              full personnel &amp; engineers information page, or click any
              team, driver, or engineer to inspect their Instagram page.
            </p>
          </div>
        </div>

        {/* Interactive Real 3D Team Car Showcase */}
        <div className="mt-8">
          <TeamCarCanvas team={selectedTeam} heightClassName="h-[300px] sm:h-[360px]" />
        </div>

        <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2">
          {TEAMS_DATA.map((team) => {
            const teamIg = team.socials.find((s) => s.platform === "instagram");
            const isSelected = selectedTeamId === team.id;

            return (
              <article
                key={team.id}
                style={
                  isSelected
                    ? { borderColor: `${team.accentColor}88` }
                    : undefined
                }
                className="glass-card relative overflow-hidden rounded-3xl p-6 transition hover:border-white/25"
              >
                <div
                  className="absolute inset-x-0 top-0 h-1"
                  style={{
                    background: `linear-gradient(90deg, ${team.accentColor}, ${team.secondaryColor})`,
                  }}
                />

                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <span
                      className="font-mono text-[11px] uppercase tracking-wider"
                      style={{ color: team.accentColor }}
                    >
                      Est. {team.foundedYear} · {team.championships} WCC Titles
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setInstagramTarget({
                          name: team.fullName,
                          role: `Formula 1 Constructor · ${team.base}`,
                          teamName: team.name,
                          accentColor: team.accentColor,
                          bio: team.history,
                          handle: teamIg?.handle,
                          url: teamIg?.url,
                          todo: teamIg?.todo,
                        })
                      }
                      className="mt-1 block text-left font-display text-2xl font-bold text-white transition hover:underline"
                    >
                      {team.fullName}
                    </button>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      onClick={() => setSelectedTeamId(team.id)}
                      style={
                        isSelected
                          ? { backgroundColor: team.accentColor }
                          : undefined
                      }
                      className={`rounded-full border px-3 py-1.5 font-mono text-[11px] transition ${
                        isSelected
                          ? "border-transparent font-semibold text-white"
                          : "border-white/15 bg-white/[0.04] text-zinc-300 hover:bg-white/15"
                      }`}
                    >
                      {isSelected ? "Active 3D Car" : "View 3D Car"}
                    </button>
                    <button
                      type="button"
                      onClick={() => openTeamInSidebar(team.id)}
                      className="rounded-full border border-white/15 bg-white/[0.04] px-3 py-1.5 font-mono text-[11px] text-zinc-200 transition hover:bg-white/15"
                    >
                      Dossier
                    </button>
                    <Link
                      href={`/teams/${team.id}`}
                      className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/[0.05] px-3 py-1.5 font-mono text-[11px] text-white transition hover:bg-white/15"
                    >
                      Info Page
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>

                <p className="mt-3 text-xs leading-relaxed text-zinc-300 sm:text-sm">
                  {team.history}
                </p>

                {/* Personnel Portrait Quick Strip (Drivers + Principal + Engineers) */}
                <div className="mt-4">
                  <p className="font-mono text-[10px] uppercase tracking-wider text-zinc-500">
                    Key Personnel (Click for Instagram)
                  </p>
                  <div className="mt-2 flex gap-2 overflow-x-auto pb-1 no-scrollbar">
                    {team.personnel.slice(0, 5).map((person) => (
                      <button
                        key={person.id}
                        type="button"
                        onClick={() =>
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
                          })
                        }
                        className="flex shrink-0 items-center gap-2 rounded-2xl border border-white/10 bg-white/[0.03] p-1.5 pr-3 text-left transition hover:border-white/30"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={person.image}
                          alt={person.name}
                          className="h-9 w-8 rounded-xl object-cover object-top"
                        />
                        <div>
                          <p className="text-[11px] font-semibold text-white">
                            {person.name}
                          </p>
                          <p className="flex items-center gap-1 font-mono text-[9px] text-zinc-400">
                            <SocialPlatformIcon platform="instagram" />
                            <span>{person.category}</span>
                          </p>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-3 text-xs">
                  <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-3">
                    <p className="flex items-center gap-1 font-mono text-[10px] uppercase text-zinc-500">
                      <Building2 className="h-3 w-3" />
                      Base &amp; Principal
                    </p>
                    <p className="mt-1 font-medium text-white">{team.base}</p>
                    <p className="text-[11px] text-zinc-400">{team.principal}</p>
                  </div>
                  <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-3">
                    <p className="font-mono text-[10px] uppercase text-zinc-500">
                      Power Unit &amp; Livery
                    </p>
                    <p className="mt-1 font-medium text-white">
                      {team.powerUnit}
                    </p>
                    <p className="truncate text-[11px] text-zinc-400">
                      {team.liveryNote}
                    </p>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap gap-2 border-t border-white/10 pt-3">
                  {team.socials.map((s, i) => (
                    <SocialLinkPill key={`${team.id}-${s.platform}-${i}`} link={s} />
                  ))}
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
