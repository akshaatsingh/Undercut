"use client";

import { useEffect, useMemo } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { SITE_SECTIONS } from "@/lib/data";
import { useScrollContext } from "@/components/layout/ScrollProvider";
import {
  SIDEBAR_VIEW_IDS,
  useTeamTheme,
  type SubpageViewId,
} from "@/components/layout/TeamThemeContext";
import { HeroSection } from "@/components/sections/HeroSection";
import { F1In60sSection } from "@/components/sections/F1In60sSection";
import { CarAnatomySection } from "@/components/sections/CarAnatomySection";
import { CarCostBreakdown } from "@/components/sections/CarCostBreakdown";
import { SteeringWheelSection } from "@/components/sections/SteeringWheelSection";
import { TiresSection } from "@/components/sections/TiresSection";
import { TracksSection } from "@/components/sections/TracksSection";
import { StandingsSection } from "@/components/sections/StandingsSection";
import { DriversSection } from "@/components/sections/DriversSection";
import { TeamsSection } from "@/components/sections/TeamsSection";
import { HistorySection } from "@/components/sections/HistorySection";
import { PresentFutureSection } from "@/components/sections/PresentFutureSection";
import { GlossaryQuizSection } from "@/components/sections/GlossaryQuizSection";
import { NewToF1Section } from "@/components/sections/NewToF1Section";
import { TeamDossierSection } from "@/components/sections/TeamDossierSection";
import { LiveStandingsStrip } from "@/components/sections/LiveStandingsStrip";
import { RoadmapFooter } from "@/components/sections/RoadmapFooter";

gsap.registerPlugin(ScrollTrigger);

export function HomePageShell() {
  const {
    selectedTeam,
    activePageView,
    pendingHomeScrollId,
    clearPendingHomeScrollId,
    openPageView,
  } = useTeamTheme();
  const { scrollToY, scrollToSection, setActiveSectionId } =
    useScrollContext();

  const subpageSections = useMemo(
    () =>
      SITE_SECTIONS.filter((s) =>
        SIDEBAR_VIEW_IDS.includes(s.id as SubpageViewId)
      ),
    []
  );

  const currentSubpageIdx = useMemo(
    () => subpageSections.findIndex((s) => s.id === activePageView),
    [subpageSections, activePageView]
  );

  const currentMeta =
    currentSubpageIdx >= 0 ? subpageSections[currentSubpageIdx] : null;

  useEffect(() => {
    if (activePageView !== "home") {
      setActiveSectionId(activePageView);
      scrollToY(0, true);
      const timer = window.setTimeout(() => {
        ScrollTrigger.refresh();
      }, 100);
      return () => window.clearTimeout(timer);
    }

    if (pendingHomeScrollId) {
      const targetId = pendingHomeScrollId;
      clearPendingHomeScrollId();
      const timer = window.setTimeout(() => {
        ScrollTrigger.refresh();
        scrollToSection(targetId);
      }, 90);
      return () => window.clearTimeout(timer);
    }

    const refreshTimer = window.setTimeout(() => {
      ScrollTrigger.refresh();
    }, 100);
    return () => window.clearTimeout(refreshTimer);
  }, [
    activePageView,
    pendingHomeScrollId,
    clearPendingHomeScrollId,
    scrollToY,
    scrollToSection,
    setActiveSectionId,
  ]);

  if (activePageView === "home") {
    return (
      <div key="home" className="relative min-h-screen bg-[#050505]">
        <HeroSection />
        <F1In60sSection />
        <CarAnatomySection />
        <CarCostBreakdown />
        <LiveStandingsStrip />
        <RoadmapFooter />
      </div>
    );
  }

  return (
    <div key={activePageView} className="relative min-h-screen bg-[#050505] pt-20">
      {/* Sub-view return & quick switcher bar */}
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 pb-2 sm:px-6">
        <button
          type="button"
          onClick={() => openPageView("home")}
          className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.05] px-4 py-2 text-xs font-semibold text-white transition hover:bg-white/15"
        >
          <ArrowLeft
            className="h-3.5 w-3.5"
            style={{ color: selectedTeam.accentColor }}
          />
          <span>Back to Main Page (Hero · Anatomy)</span>
        </button>

        {currentMeta && (
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={currentSubpageIdx <= 0}
              onClick={() =>
                openPageView(subpageSections[currentSubpageIdx - 1].id)
              }
              className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5 text-xs font-medium text-zinc-300 transition hover:border-white/25 hover:text-white disabled:cursor-not-allowed disabled:opacity-35"
            >
              <ArrowLeft className="h-3 w-3" />
              <span>
                {currentSubpageIdx > 0
                  ? subpageSections[currentSubpageIdx - 1].shortTitle
                  : "Prev"}
              </span>
            </button>

            <button
              type="button"
              disabled={
                currentSubpageIdx < 0 ||
                currentSubpageIdx >= subpageSections.length - 1
              }
              onClick={() =>
                openPageView(subpageSections[currentSubpageIdx + 1].id)
              }
              className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/[0.06] px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-white/15 disabled:cursor-not-allowed disabled:opacity-35"
            >
              <span>
                {currentSubpageIdx >= 0 &&
                currentSubpageIdx < subpageSections.length - 1
                  ? subpageSections[currentSubpageIdx + 1].shortTitle
                  : "End"}
              </span>
              <ArrowRight
                className="h-3 w-3"
                style={{ color: selectedTeam.accentColor }}
              />
            </button>
          </div>
        )}
      </div>

      {/* Active dedicated full view */}
      {activePageView === "new-to-f1" && <NewToF1Section />}
      {activePageView === "team-dossier" && <TeamDossierSection />}
      {activePageView === "steering-wheel" && <SteeringWheelSection />}
      {activePageView === "tires" && <TiresSection />}
      {activePageView === "tracks" && <TracksSection />}
      {activePageView === "standings" && <StandingsSection />}
      {activePageView === "drivers" && <DriversSection />}
      {activePageView === "teams" && <TeamsSection />}
      {activePageView === "history" && <HistorySection />}
      {activePageView === "present-future" && <PresentFutureSection />}
      {activePageView === "glossary-quiz" && <GlossaryQuizSection />}

      <RoadmapFooter />
    </div>
  );
}
