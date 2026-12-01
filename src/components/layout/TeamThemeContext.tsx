"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { TEAMS_DATA } from "@/lib/data";
import type { TeamSpec } from "@/types/f1";
import type { InstagramPreviewTarget } from "@/components/ui/InstagramModal";

export const SIDEBAR_VIEW_IDS = [
  "new-to-f1",
  "team-dossier",
  "steering-wheel",
  "tires",
  "tracks",
  "standings",
  "drivers",
  "teams",
  "history",
  "present-future",
  "glossary-quiz",
] as const;

export type SubpageViewId = (typeof SIDEBAR_VIEW_IDS)[number];
export type PageView = "home" | SubpageViewId;

interface TeamThemeContextValue {
  selectedTeam: TeamSpec;
  selectedTeamId: string;
  setSelectedTeamId: (id: string) => void;
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
  explorerOpen: boolean;
  setExplorerOpen: (open: boolean) => void;
  activePageView: PageView;
  pendingHomeScrollId: string | null;
  clearPendingHomeScrollId: () => void;
  openPageView: (id: string) => void;
  openTeamDossier: (id?: string) => void;
  instagramTarget: InstagramPreviewTarget | null;
  setInstagramTarget: (target: InstagramPreviewTarget | null) => void;
}

const TeamThemeContext = createContext<TeamThemeContextValue>({
  selectedTeam: TEAMS_DATA[0],
  selectedTeamId: "red-bull",
  setSelectedTeamId: () => {},
  sidebarOpen: false,
  setSidebarOpen: () => {},
  explorerOpen: false,
  setExplorerOpen: () => {},
  activePageView: "home",
  pendingHomeScrollId: null,
  clearPendingHomeScrollId: () => {},
  openPageView: () => {},
  openTeamDossier: () => {},
  instagramTarget: null,
  setInstagramTarget: () => {},
});

export function useTeamTheme() {
  return useContext(TeamThemeContext);
}

export function TeamThemeProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [selectedTeamId, setSelectedTeamId] = useState("red-bull");
  const [sidebarOpen, setSidebarOpenState] = useState(false);
  const [explorerOpen, setExplorerOpenState] = useState(false);
  const [activePageView, setActivePageView] = useState<PageView>("home");
  const [pendingHomeScrollId, setPendingHomeScrollId] = useState<string | null>(
    null
  );
  const [instagramTarget, setInstagramTarget] =
    useState<InstagramPreviewTarget | null>(null);

  const selectedTeam = useMemo(
    () => TEAMS_DATA.find((t) => t.id === selectedTeamId) ?? TEAMS_DATA[0],
    [selectedTeamId]
  );

  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty("--accent-f1", selectedTeam.accentColor);
    root.style.setProperty(
      "--accent-f1-glow",
      `${selectedTeam.accentColor}59`
    );
  }, [selectedTeam]);

  const setSidebarOpen = useCallback((open: boolean) => {
    setSidebarOpenState(open);
    if (open) {
      setExplorerOpenState(false);
    }
  }, []);

  const setExplorerOpen = useCallback((open: boolean) => {
    setExplorerOpenState(open);
    if (open) {
      setSidebarOpenState(false);
    }
  }, []);

  const clearPendingHomeScrollId = useCallback(() => {
    setPendingHomeScrollId(null);
  }, []);

  const openPageView = useCallback(
    (id: string) => {
      setSidebarOpenState(false);
      setExplorerOpenState(false);

      const isSubpage = SIDEBAR_VIEW_IDS.includes(id as SubpageViewId);
      const targetView: PageView = isSubpage ? (id as SubpageViewId) : "home";

      if (targetView !== activePageView && typeof window !== "undefined") {
        // Revert any GSAP pin-spacer DOM wrappers BEFORE React unmounts nodes
        ScrollTrigger.getAll().forEach((st) => st.kill(true));
      }

      setActivePageView(targetView);

      if (isSubpage) {
        setPendingHomeScrollId(null);
      } else {
        setPendingHomeScrollId(id === "home" ? "hero" : id);
      }
    },
    [activePageView]
  );

  const openTeamDossier = useCallback(
    (id?: string) => {
      if (id) {
        setSelectedTeamId(id);
      }
      openPageView("team-dossier");
    },
    [openPageView]
  );

  const value = useMemo(
    () => ({
      selectedTeam,
      selectedTeamId,
      setSelectedTeamId,
      sidebarOpen,
      setSidebarOpen,
      explorerOpen,
      setExplorerOpen,
      activePageView,
      pendingHomeScrollId,
      clearPendingHomeScrollId,
      openPageView,
      openTeamDossier,
      instagramTarget,
      setInstagramTarget,
    }),
    [
      selectedTeam,
      selectedTeamId,
      sidebarOpen,
      setSidebarOpen,
      explorerOpen,
      setExplorerOpen,
      activePageView,
      pendingHomeScrollId,
      clearPendingHomeScrollId,
      openPageView,
      openTeamDossier,
      instagramTarget,
    ]
  );

  return (
    <TeamThemeContext.Provider value={value}>
      {children}
    </TeamThemeContext.Provider>
  );
}
