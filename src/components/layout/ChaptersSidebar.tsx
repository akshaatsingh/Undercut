"use client";

import { useEffect, useMemo } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  Award,
  BookOpen,
  Compass,
  Disc,
  Gamepad2,
  Globe,
  History,
  Home,
  Layers,
  Shield,
  Sparkles,
  Timer,
  Trophy,
  Wrench,
  X,
} from "lucide-react";
import { SITE_SECTIONS } from "@/lib/data";
import { useScrollContext } from "@/components/layout/ScrollProvider";
import {
  SIDEBAR_VIEW_IDS,
  useTeamTheme,
  type SubpageViewId,
} from "@/components/layout/TeamThemeContext";

const SECTION_ICONS: Record<string, typeof Layers> = {
  hero: Home,
  "f1-in-60s": Timer,
  "car-anatomy": Wrench,
  "new-to-f1": BookOpen,
  "team-dossier": Shield,
  "steering-wheel": Gamepad2,
  tires: Disc,
  tracks: Globe,
  standings: Trophy,
  drivers: Award,
  teams: Shield,
  history: History,
  "present-future": Sparkles,
  "glossary-quiz": BookOpen,
};

export function ChaptersSidebar() {
  const {
    selectedTeam,
    explorerOpen,
    setExplorerOpen,
    activePageView,
    openPageView,
  } = useTeamTheme();
  const { activeSectionId, prefersReducedMotion } = useScrollContext();

  const homeSections = useMemo(
    () =>
      SITE_SECTIONS.filter(
        (s) => !SIDEBAR_VIEW_IDS.includes(s.id as SubpageViewId)
      ),
    []
  );

  const subpageSections = useMemo(
    () =>
      SITE_SECTIONS.filter((s) =>
        SIDEBAR_VIEW_IDS.includes(s.id as SubpageViewId)
      ),
    []
  );

  useEffect(() => {
    if (!explorerOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setExplorerOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [explorerOpen, setExplorerOpen]);

  return (
    <AnimatePresence>
      {explorerOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setExplorerOpen(false)}
            className="fixed inset-0 z-[75] bg-black/75 backdrop-blur-sm"
          />

          <motion.aside
            aria-label="Pitwall Topics Sidebar"
            initial={prefersReducedMotion ? false : { x: "100%" }}
            animate={{ x: 0 }}
            exit={prefersReducedMotion ? undefined : { x: "100%" }}
            transition={{ type: "spring", stiffness: 320, damping: 32 }}
            className="fixed inset-y-0 right-0 z-[80] flex w-full max-w-md flex-col border-l border-white/15 bg-[#09090c] shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-white/10 px-5 py-4 sm:px-6">
              <div>
                <p
                  className="font-mono text-[10px] uppercase tracking-[0.22em]"
                  style={{ color: selectedTeam.accentColor }}
                >
                  Pitwall Directory
                </p>
                <h2 className="mt-0.5 flex items-center gap-2 text-lg font-bold text-white">
                  <Compass
                    className="h-5 w-5"
                    style={{ color: selectedTeam.accentColor }}
                  />
                  <span>Explore Formula 1</span>
                </h2>
              </div>

              <button
                type="button"
                onClick={() => setExplorerOpen(false)}
                aria-label="Close explore sidebar"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/5 text-zinc-300 transition hover:bg-white/15 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Clean Navigation List */}
            <div
              data-lenis-prevent
              className="flex-1 space-y-6 overflow-y-auto px-5 py-5 sm:px-6"
            >
              {/* Main Page Group */}
              <div>
                <p className="mb-2.5 font-mono text-[10px] uppercase tracking-[0.2em] text-zinc-400">
                  Main Page
                </p>
                <div className="space-y-2">
                  {homeSections.map((sec) => {
                    const Icon = SECTION_ICONS[sec.id] ?? Layers;
                    const isActive =
                      activePageView === "home" && activeSectionId === sec.id;
                    return (
                      <button
                        key={sec.id}
                        type="button"
                        onClick={() => openPageView(sec.id)}
                        className={`group flex w-full items-center justify-between rounded-2xl border px-4 py-3 text-left transition ${
                          isActive
                            ? "text-white"
                            : "border-white/10 bg-white/[0.03] text-zinc-200 hover:border-white/25 hover:bg-white/[0.06]"
                        }`}
                        style={
                          isActive
                            ? {
                                borderColor: `${selectedTeam.accentColor}99`,
                                backgroundColor: `${selectedTeam.accentColor}1E`,
                              }
                            : undefined
                        }
                      >
                        <div className="flex items-center gap-3">
                          <span
                            className="flex h-8 w-8 items-center justify-center rounded-xl border border-white/10 bg-black/50"
                            style={{ color: selectedTeam.accentColor }}
                          >
                            <Icon className="h-4 w-4" />
                          </span>
                          <div>
                            <p className="text-sm font-semibold text-white">
                              {sec.shortTitle}
                            </p>
                            <p className="text-[11px] text-zinc-400">
                              {sec.title}
                            </p>
                          </div>
                        </div>
                        <ArrowRight className="h-4 w-4 text-zinc-500 transition group-hover:translate-x-0.5 group-hover:text-white" />
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Dedicated Page Views Group */}
              <div>
                <p className="mb-2.5 font-mono text-[10px] uppercase tracking-[0.2em] text-zinc-400">
                  Deep-Dive Views (Opens On Page)
                </p>
                <div className="space-y-2">
                  {subpageSections.map((sec) => {
                    const Icon = SECTION_ICONS[sec.id] ?? Layers;
                    const isActive = activePageView === sec.id;
                    return (
                      <button
                        key={sec.id}
                        type="button"
                        onClick={() => openPageView(sec.id)}
                        className={`group flex w-full items-center justify-between rounded-2xl border px-4 py-3 text-left transition ${
                          isActive
                            ? "text-white"
                            : "border-white/10 bg-white/[0.03] text-zinc-200 hover:border-white/25 hover:bg-white/[0.06]"
                        }`}
                        style={
                          isActive
                            ? {
                                borderColor: `${selectedTeam.accentColor}99`,
                                backgroundColor: `${selectedTeam.accentColor}1E`,
                              }
                            : undefined
                        }
                      >
                        <div className="flex items-center gap-3">
                          <span
                            className="flex h-8 w-8 items-center justify-center rounded-xl border border-white/10 bg-black/50"
                            style={{ color: selectedTeam.accentColor }}
                          >
                            <Icon className="h-4 w-4" />
                          </span>
                          <div>
                            <p className="text-sm font-semibold text-white">
                              {sec.shortTitle}
                            </p>
                            <p className="text-[11px] text-zinc-400">
                              {sec.title}
                            </p>
                          </div>
                        </div>
                        <ArrowRight className="h-4 w-4 text-zinc-500 transition group-hover:translate-x-0.5 group-hover:text-white" />
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
