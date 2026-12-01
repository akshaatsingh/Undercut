"use client";

import { useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { BookOpen, ChevronDown, Layers, Shield, Trophy, X } from "lucide-react";
import { SITE_SECTIONS } from "@/lib/data";
import { useScrollContext } from "@/components/layout/ScrollProvider";
import {
  SIDEBAR_VIEW_IDS,
  useTeamTheme,
  type SubpageViewId,
} from "@/components/layout/TeamThemeContext";

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { activeSectionId } = useScrollContext();
  const {
    selectedTeam,
    setExplorerOpen,
    activePageView,
    openPageView,
  } = useTeamTheme();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const displayedSectionId =
    activePageView !== "home" ? activePageView : activeSectionId;

  const currentSection =
    SITE_SECTIONS.find((s) => s.id === displayedSectionId) ?? SITE_SECTIONS[0];

  const handleNavigate = (id: string) => {
    setDrawerOpen(false);
    openPageView(id);
    if (pathname !== "/") {
      router.push("/");
    }
  };

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-50 px-4 pt-3 sm:px-6">
        <nav
          aria-label="Primary navigation"
          className="glass-pill mx-auto flex max-w-7xl items-center justify-between rounded-full px-4 py-2 sm:px-6"
        >
          {/* Left Wordmark */}
          <button
            type="button"
            onClick={() => handleNavigate("hero")}
            className="group flex items-center gap-2.5 rounded-full pr-2 text-left focus:outline-none focus-visible:ring-2"
          >
            <span className="relative flex h-2.5 w-2.5 items-center justify-center">
              <span
                className="absolute inline-flex h-full w-full animate-ping rounded-full opacity-60"
                style={{ backgroundColor: selectedTeam.accentColor }}
              />
              <span
                className="relative inline-flex h-2 w-2 rounded-full"
                style={{ backgroundColor: selectedTeam.accentColor }}
              />
            </span>
            <span className="font-display text-sm font-bold tracking-[0.14em] text-white sm:text-base">
              PITWALL
            </span>
            <span
              className="hidden rounded-full border border-white/10 bg-white/[0.04] px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider sm:inline-block"
              style={{ color: selectedTeam.accentColor }}
            >
              {selectedTeam.name}
            </span>
          </button>

          {/* Center Section Indicator Pill */}
          <button
            type="button"
            onClick={() => setDrawerOpen((prev) => !prev)}
            aria-expanded={drawerOpen}
            aria-controls="navigation-drawer"
            className="flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-1.5 text-xs font-medium text-zinc-200 transition hover:border-white/25 hover:bg-white/[0.08]"
          >
            <span className="max-w-[130px] truncate sm:max-w-none">
              {currentSection.shortTitle}
            </span>
            <ChevronDown
              className={`h-3.5 w-3.5 text-zinc-400 transition-transform duration-200 ${
                drawerOpen ? "rotate-180" : ""
              }`}
            />
          </button>

          {/* Right Quick Links + Beginner Guide + Constructor Sidebar Trigger */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => handleNavigate("new-to-f1")}
              className="flex items-center gap-1.5 rounded-full border bg-white/[0.08] px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-white/15"
              style={{
                borderColor:
                  activePageView === "new-to-f1"
                    ? selectedTeam.accentColor
                    : `${selectedTeam.accentColor}66`,
                backgroundColor:
                  activePageView === "new-to-f1"
                    ? `${selectedTeam.accentColor}26`
                    : undefined,
              }}
            >
              <BookOpen
                className="h-3.5 w-3.5"
                style={{ color: selectedTeam.accentColor }}
              />
              <span>New to F1</span>
            </button>
            <button
              type="button"
              onClick={() => handleNavigate("standings")}
              className="flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-emerald-500/20"
            >
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
              </span>
              <Trophy className="hidden h-3.5 w-3.5 text-emerald-400 sm:inline" />
              <span className="hidden md:inline">Live Standings</span>
              <span className="md:hidden">Live</span>
            </button>
            <button
              type="button"
              onClick={() => handleNavigate("car-anatomy")}
              className="hidden rounded-full px-3 py-1.5 text-xs font-medium text-zinc-300 transition hover:bg-white/[0.06] hover:text-white xl:inline-flex"
            >
              Anatomy
            </button>
            <button
              type="button"
              onClick={() => handleNavigate("team-dossier")}
              className="flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.05] px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-white/15"
              style={{
                borderColor:
                  activePageView === "team-dossier"
                    ? selectedTeam.accentColor
                    : undefined,
                backgroundColor:
                  activePageView === "team-dossier"
                    ? `${selectedTeam.accentColor}26`
                    : undefined,
              }}
            >
              <Shield
                className="h-3.5 w-3.5"
                style={{ color: selectedTeam.accentColor }}
              />
              <span className="hidden sm:inline">Team Dossier</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setDrawerOpen(false);
                setExplorerOpen(true);
              }}
              aria-label="Open Pitwall sidebar directory"
              className="flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-black transition hover:bg-zinc-200"
            >
              <Layers className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Explore</span>
            </button>
          </div>
        </nav>
      </header>

      {/* Navigation Drawer */}
      <AnimatePresence>
        {drawerOpen && (
          <motion.div
            id="navigation-drawer"
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="fixed inset-x-0 top-[68px] z-50 px-4 sm:px-6"
          >
            <div className="glass-card mx-auto max-w-4xl rounded-3xl p-5 sm:p-6">
              <div className="mb-4 flex items-center justify-between border-b border-white/10 pb-3">
                <div>
                  <p
                    className="font-mono text-[11px] uppercase tracking-[0.2em]"
                    style={{ color: selectedTeam.accentColor }}
                  >
                    Pitwall Index
                  </p>
                  <p className="text-xs text-zinc-400">
                    Jump to Hero, 60s Intro, Car Anatomy, or open any dedicated
                    F1 view.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  aria-label="Close navigation index"
                  className="rounded-full border border-white/10 p-1.5 text-zinc-400 transition hover:border-white/30 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {SITE_SECTIONS.map((section) => {
                  const isActive = section.id === displayedSectionId;
                  const isDedicatedView = SIDEBAR_VIEW_IDS.includes(
                    section.id as SubpageViewId
                  );
                  return (
                    <button
                      key={section.id}
                      type="button"
                      onClick={() => handleNavigate(section.id)}
                      style={
                        isActive
                          ? {
                              borderColor: `${selectedTeam.accentColor}99`,
                              backgroundColor: `${selectedTeam.accentColor}1E`,
                            }
                          : undefined
                      }
                      className={`flex items-center justify-between rounded-2xl border px-3.5 py-2.5 text-left transition ${
                        isActive
                          ? "text-white"
                          : "border-white/10 bg-white/[0.03] text-zinc-200 hover:border-white/25 hover:bg-white/[0.06]"
                      }`}
                    >
                      <div className="min-w-0 pr-2">
                        <p className="truncate text-xs font-semibold text-white">
                          {section.shortTitle}
                        </p>
                        <p className="truncate text-[10px] text-zinc-400">
                          {section.title}
                        </p>
                      </div>
                      <span
                        className={`shrink-0 rounded-full px-2 py-0.5 font-mono text-[9px] uppercase tracking-wider ${
                          isDedicatedView
                            ? "bg-white/10 text-zinc-200"
                            : "bg-emerald-500/15 text-emerald-300"
                        }`}
                      >
                        {isDedicatedView ? "View" : "Main"}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
