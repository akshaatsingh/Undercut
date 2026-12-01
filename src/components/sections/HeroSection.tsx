"use client";

import { useEffect, useRef } from "react";
import dynamic from "next/dynamic";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowDown, Flame, Gauge, Palette, Weight, Wind } from "lucide-react";
import { TEAMS_DATA } from "@/lib/data";
import { useScrollContext } from "@/components/layout/ScrollProvider";
import { useTeamTheme } from "@/components/layout/TeamThemeContext";
import { useViewportActive } from "@/hooks/useViewportActive";
import { LazyCanvasShell } from "@/components/three/LazyCanvasShell";

gsap.registerPlugin(ScrollTrigger);

const HeroCarCanvas = dynamic(
  () =>
    import("@/components/three/HeroCarCanvas").then((mod) => mod.HeroCarCanvas),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full w-full items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="h-10 w-10 animate-spin rounded-full border-2 border-white/10 border-t-[var(--accent-f1)]" />
          <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-zinc-500">
            Initializing 3D Chassis
          </span>
        </div>
      </div>
    ),
  }
);

const HERO_METRICS = [
  { icon: Flame, label: "Power Output", value: "1,000+ HP" },
  { icon: Gauge, label: "Top Speed", value: "350+ km/h" },
  { icon: Wind, label: "Lateral Load", value: "5.5G+" },
  { icon: Weight, label: "Min Weight", value: "~798 kg" },
];

export function HeroSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const headlineRef = useRef<HTMLDivElement>(null);
  const heroProgressRef = useRef(0);
  const isViewportActive = useViewportActive(sectionRef);
  const { prefersReducedMotion, setActiveSectionId, scrollToSection } =
    useScrollContext();
  const { selectedTeam, selectedTeamId, setSelectedTeamId, openTeamInSidebar } =
    useTeamTheme();

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const ctx = gsap.context(() => {
      if (!prefersReducedMotion && headlineRef.current) {
        const lines = headlineRef.current.querySelectorAll("[data-hero-line]");
        gsap.fromTo(
          lines,
          { opacity: 0, y: 28, filter: "blur(8px)" },
          {
            opacity: 1,
            y: 0,
            filter: "blur(0px)",
            duration: 0.85,
            stagger: 0.1,
            ease: "power3.out",
          }
        );
      }

      ScrollTrigger.create({
        trigger: el,
        start: "top top",
        end: prefersReducedMotion ? "bottom top" : "+=70%",
        pin: !prefersReducedMotion,
        scrub: !prefersReducedMotion,
        onEnter: () => setActiveSectionId("hero"),
        onEnterBack: () => setActiveSectionId("hero"),
        onUpdate: (self) => {
          heroProgressRef.current = self.progress;
          if (headlineRef.current && !prefersReducedMotion) {
            headlineRef.current.style.opacity = String(
              Math.max(0.15, 1 - self.progress * 1.15)
            );
          }
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [prefersReducedMotion, setActiveSectionId]);

  return (
    <div className="relative">
      <section
        id="hero"
        ref={sectionRef}
        aria-label="Hero: Everything about F1. One scroll."
        className="relative flex min-h-screen w-full flex-col justify-between overflow-hidden bg-[#050505] pt-20 pb-8"
      >
      <div
        aria-hidden="true"
        className="telemetry-grid pointer-events-none absolute inset-0 opacity-40"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 h-[580px] w-[580px] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-20 transition-opacity duration-500"
        style={{
          background: `radial-gradient(circle, ${selectedTeam.accentColor} 0%, transparent 70%)`,
        }}
      />

      {/* Full-bleed 3D F1 Car Canvas */}
      <div
        aria-label="Interactive 3D Formula 1 car rotating with scroll"
        className="absolute inset-0 z-10"
      >
        <LazyCanvasShell fallbackLabel="3D F1 Car preview requires WebGL support.">
          <HeroCarCanvas
            scrollProgressRef={heroProgressRef}
            team={selectedTeam}
            reducedMotion={prefersReducedMotion}
            isActive={isViewportActive}
          />
        </LazyCanvasShell>
      </div>

      {/* Top Headline + Constructor Livery Selector */}
      <div
        ref={headlineRef}
        className="relative z-20 mx-auto mt-3 flex w-full max-w-7xl flex-col items-center px-6 text-center sm:mt-6"
      >
        <div
          data-hero-line
          className="inline-flex items-center gap-2 rounded-full border border-white/12 bg-black/55 px-3.5 py-1 backdrop-blur-md"
        >
          <span
            className="h-2 w-2 rounded-full"
            style={{ backgroundColor: selectedTeam.accentColor }}
          />
          <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-zinc-300">
            01 · {selectedTeam.name} 3D Livery
          </span>
        </div>

        <h1
          data-hero-line
          className="mt-4 max-w-4xl font-display text-4xl font-bold leading-[0.98] tracking-[-0.04em] text-white sm:text-6xl md:text-7xl lg:text-[5rem]"
        >
          Everything about F1.{" "}
          <span
            className="bg-clip-text text-transparent transition-all duration-300"
            style={{
              backgroundImage: `linear-gradient(90deg, #ffffff 10%, ${selectedTeam.accentColor} 100%)`,
            }}
          >
            One scroll.
          </span>
        </h1>

        {/* Live Constructor Livery & Site Theme Picker */}
        <div
          data-hero-line
          className="mt-5 flex max-w-full flex-wrap items-center justify-center gap-1.5 rounded-2xl border border-white/10 bg-black/65 p-1.5 backdrop-blur-md"
        >
          <span className="hidden items-center gap-1 px-2 font-mono text-[10px] uppercase tracking-wider text-zinc-400 sm:inline-flex">
            <Palette className="h-3 w-3" style={{ color: selectedTeam.accentColor }} />
            3D Car Livery:
          </span>
          {TEAMS_DATA.map((t) => {
            const active = t.id === selectedTeamId;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setSelectedTeamId(t.id)}
                className={`flex items-center gap-1.5 rounded-xl px-2.5 py-1 font-mono text-[11px] transition ${
                  active
                    ? "bg-white/15 font-semibold text-white ring-1 ring-white/30"
                    : "text-zinc-400 hover:bg-white/[0.06] hover:text-white"
                }`}
              >
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: t.accentColor }}
                />
                {t.name}
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => openTeamInSidebar(selectedTeamId)}
            className="rounded-xl px-2.5 py-1 font-mono text-[11px] font-semibold text-white transition hover:opacity-90"
            style={{ backgroundColor: selectedTeam.accentColor }}
          >
            Team Dossier →
          </button>
        </div>
      </div>

      {/* Bottom Telemetry Strip & Scroll Hint */}
      <div className="relative z-20 mx-auto flex w-full max-w-7xl flex-col items-center gap-4 px-6">
        <div className="grid w-full max-w-3xl grid-cols-2 gap-2.5 sm:grid-cols-4">
          {HERO_METRICS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.label}
                className="glass-pill flex items-center gap-3 rounded-2xl px-3.5 py-2.5"
              >
                <Icon
                  className="h-4 w-4 shrink-0"
                  style={{ color: selectedTeam.accentColor }}
                />
                <div className="min-w-0">
                  <p className="truncate font-mono text-[10px] uppercase tracking-wider text-zinc-400">
                    {item.label}
                  </p>
                  <p className="font-display text-sm font-semibold text-white">
                    {item.value}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => scrollToSection("f1-in-60s")}
          className="group flex flex-col items-center gap-1.5 rounded-full px-4 py-1 text-xs font-medium text-zinc-400 transition hover:text-white"
        >
          <span className="font-mono text-[11px] uppercase tracking-[0.22em]">
            Scroll to explore
          </span>
          <span className="flex h-7 w-5 items-start justify-center rounded-full border border-white/20 p-1">
            <ArrowDown
              className="h-3 w-3 animate-bounce"
              style={{ color: selectedTeam.accentColor }}
            />
          </span>
        </button>
      </div>
      </section>
    </div>
  );
}
