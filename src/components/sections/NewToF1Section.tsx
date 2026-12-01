"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Compass,
  Flag,
  Gauge,
  HelpCircle,
  Lightbulb,
  Search,
  Sparkles,
  Timer,
  Trophy,
  X,
  Zap,
} from "lucide-react";
import { NEW_TO_F1_MODULES } from "@/lib/data";
import { useTeamTheme } from "@/components/layout/TeamThemeContext";
import type { NewToF1Module, NewToF1Topic } from "@/types/f1";

const MODULE_JUMP_MAP: Record<
  string,
  Array<{ label: string; sectionId: string }>
> = {
  basics: [
    { label: "Hero 3D F1 Car", sectionId: "hero" },
    { label: "F1 in 60 Seconds", sectionId: "f1-in-60s" },
    { label: "Car Anatomy (13 Parts)", sectionId: "car-anatomy" },
  ],
  weekend: [
    { label: "F1 in 60 Seconds", sectionId: "f1-in-60s" },
    { label: "Circuits & World Map", sectionId: "tracks" },
  ],
  qualifying: [
    { label: "Live Standings", sectionId: "standings" },
    { label: "Drivers Grid", sectionId: "drivers" },
  ],
  "race-day": [
    { label: "Steering Wheel 3D", sectionId: "steering-wheel" },
    { label: "Live Standings", sectionId: "standings" },
  ],
  strategy: [
    { label: "Pirelli Tire Compounds", sectionId: "tires" },
    { label: "Constructors", sectionId: "teams" },
  ],
  overtaking: [
    { label: "Car Anatomy (DRS Wing)", sectionId: "car-anatomy" },
    { label: "Steering Wheel Controls", sectionId: "steering-wheel" },
  ],
  "flags-penalties": [
    { label: "Track Flags (F1 in 60s)", sectionId: "f1-in-60s" },
    { label: "Glossary & Rookie Quiz", sectionId: "glossary-quiz" },
  ],
  "watch-guide": [
    { label: "Live Standings", sectionId: "standings" },
    { label: "Glossary & Rookie Quiz", sectionId: "glossary-quiz" },
  ],
};

function LightsOutReactionMini({ accentColor }: { accentColor: string }) {
  const [phase, setPhase] = useState<
    "idle" | "sequence" | "go" | "done" | "jump"
  >("idle");
  const [litCount, setLitCount] = useState(0);
  const [reactionMs, setReactionMs] = useState<number | null>(null);
  const timersRef = useRef<number[]>([]);
  const goTimeRef = useRef<number>(0);

  const clearAllTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  useEffect(() => {
    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
      timersRef.current = [];
    };
  }, []);

  const startLights = () => {
    clearAllTimers();
    setReactionMs(null);
    setLitCount(1);
    setPhase("sequence");

    for (let step = 2; step <= 5; step++) {
      const id = window.setTimeout(() => {
        setLitCount(step);
      }, (step - 1) * 550);
      timersRef.current.push(id);
    }

    const randomDelay = 2400 + Math.floor(Math.random() * 1600);
    const goId = window.setTimeout(() => {
      setLitCount(0);
      setPhase("go");
      goTimeRef.current = performance.now();
    }, randomDelay);
    timersRef.current.push(goId);
  };

  const handleLaunchClick = () => {
    if (phase === "idle" || phase === "done" || phase === "jump") {
      startLights();
      return;
    }
    if (phase === "sequence") {
      clearAllTimers();
      setLitCount(0);
      setPhase("jump");
      return;
    }
    if (phase === "go") {
      const elapsed = Math.round(performance.now() - goTimeRef.current);
      setReactionMs(elapsed);
      setPhase("done");
    }
  };

  return (
    <div className="rounded-2xl border border-white/10 bg-black/50 p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-zinc-400">
            Interactive Mini-Drill · 5 Red Lights
          </p>
          <p className="mt-0.5 text-xs text-zinc-300 sm:text-sm">
            Wait for all 5 pairs to light up, then click{" "}
            <span className="font-semibold text-white">LAUNCH</span> the instant
            they turn OFF.
          </p>
        </div>

        <button
          type="button"
          onClick={handleLaunchClick}
          className="rounded-xl px-4 py-2 text-xs font-bold uppercase tracking-wider text-white transition hover:brightness-110"
          style={{
            backgroundColor:
              phase === "go"
                ? "#16a34a"
                : phase === "sequence"
                  ? "#dc2626"
                  : accentColor,
          }}
        >
          {phase === "idle" && "Start Lights"}
          {phase === "sequence" && "Wait... (Click on Out!)"}
          {phase === "go" && "LIGHTS OUT! CLICK!"}
          {phase === "done" && "Retry Start"}
          {phase === "jump" && "Jump Start! Retry"}
        </button>
      </div>

      <div className="mt-4 flex items-center justify-center gap-4 rounded-xl border border-white/10 bg-zinc-950 py-3.5">
        {[1, 2, 3, 4, 5].map((pod) => {
          const isOn = pod <= litCount;
          return (
            <div
              key={pod}
              className="flex flex-col gap-1.5 rounded-md border border-white/10 bg-zinc-900 px-2.5 py-2"
            >
              <span
                className="h-4 w-4 rounded-full transition-all duration-100"
                style={{
                  backgroundColor: isOn ? "#ef4444" : "#27272a",
                  boxShadow: isOn ? "0 0 14px #ef4444" : "none",
                }}
              />
              <span
                className="h-4 w-4 rounded-full transition-all duration-100"
                style={{
                  backgroundColor: isOn ? "#ef4444" : "#27272a",
                  boxShadow: isOn ? "0 0 14px #ef4444" : "none",
                }}
              />
            </div>
          );
        })}
      </div>

      {phase === "jump" && (
        <p className="mt-2.5 text-center font-mono text-xs text-red-400">
          Jump Start! +5s / Drive-Through Penalty — wait until ALL 5 red lights
          turn off!
        </p>
      )}
      {phase === "done" && reactionMs !== null && (
        <p className="mt-2.5 text-center font-mono text-xs text-emerald-400">
          Reaction time: <span className="font-bold">{reactionMs} ms</span>{" "}
          {reactionMs <= 220
            ? "(F1 Pro Reaction! Avg grid start is ~180–230 ms)"
            : reactionMs <= 340
              ? "(Solid midfield launch!)"
              : "(Keep practicing — rivals got the jump into Turn 1!)"}
        </p>
      )}
    </div>
  );
}

function ModuleVisualAid({
  moduleId,
  accentColor,
}: {
  moduleId: string;
  accentColor: string;
}) {
  if (moduleId === "basics") {
    return (
      <div className="grid gap-3 md:grid-cols-2">
        <div className="glass-card rounded-2xl p-4">
          <p className="font-mono text-[10px] uppercase tracking-wider text-zinc-400">
            Spotting Teammates on TV
          </p>
          <div className="mt-2.5 flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-zinc-950 px-3 py-1.5 text-xs font-semibold text-white">
              <span className="h-2.5 w-4 rounded-sm bg-zinc-700" />
              Black T-Cam (Car #1)
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-yellow-400/30 bg-yellow-400/10 px-3 py-1.5 text-xs font-semibold text-yellow-300">
              <span className="h-2.5 w-4 rounded-sm bg-yellow-400" />
              Neon Yellow (Car #2)
            </span>
          </div>
        </div>
        <div className="glass-card rounded-2xl p-4">
          <p className="font-mono text-[10px] uppercase tracking-wider text-zinc-400">
            Two Championships Every Year
          </p>
          <div className="mt-2.5 flex flex-wrap gap-2 text-xs">
            <span className="rounded-lg border border-white/10 bg-black/40 px-3 py-1.5 text-zinc-200">
              <strong className="text-white">WDC</strong> · Drivers&apos; World
              Champion
            </span>
            <span className="rounded-lg border border-white/10 bg-black/40 px-3 py-1.5 text-zinc-200">
              <strong className="text-white">WCC</strong> · Best Constructor (2
              Cars)
            </span>
          </div>
        </div>
      </div>
    );
  }

  if (moduleId === "weekend") {
    return (
      <div className="grid gap-3 md:grid-cols-3">
        {[
          {
            day: "Friday",
            std: "FP1 (1h) + FP2 (1h)",
            sprint: "FP1 (1h) + Sprint Quali",
          },
          {
            day: "Saturday",
            std: "FP3 (1h) + Qualifying",
            sprint: "Sprint Race (100km) + GP Quali",
          },
          {
            day: "Sunday",
            std: "Grand Prix (~305 km)",
            sprint: "Grand Prix (~305 km)",
          },
        ].map((item) => (
          <div key={item.day} className="glass-card rounded-2xl p-4">
            <p
              className="font-mono text-xs font-bold uppercase tracking-wider"
              style={{ color: accentColor }}
            >
              {item.day}
            </p>
            <p className="mt-2 text-xs text-zinc-300">
              <span className="text-zinc-500">Standard:</span> {item.std}
            </p>
            <p className="mt-1 text-xs text-zinc-300">
              <span className="text-zinc-500">Sprint:</span> {item.sprint}
            </p>
          </div>
        ))}
      </div>
    );
  }

  if (moduleId === "qualifying") {
    return (
      <div className="grid gap-3 md:grid-cols-3">
        {[
          {
            stage: "Q1 · 18 mins",
            cars: "All Cars Compete",
            drop: "Slowest 5 Out (P16–Back)",
            tone: "border-white/10 bg-white/[0.03]",
          },
          {
            stage: "Q2 · 15 mins",
            cars: "Top 15 Advance (Times Reset)",
            drop: "Slowest 5 Out (P11–P15)",
            tone: "border-white/15 bg-white/[0.04]",
          },
          {
            stage: "Q3 · 12 mins",
            cars: "Top 10 Shootout",
            drop: "P1 Fastest Lap = POLE POSITION",
            tone: "border-amber-400/35 bg-amber-400/10",
          },
        ].map((q) => (
          <div key={q.stage} className={`rounded-2xl border p-4 ${q.tone}`}>
            <p className="font-mono text-xs font-bold text-white">{q.stage}</p>
            <p className="mt-1 text-sm text-zinc-300">{q.cars}</p>
            <p
              className="mt-2 font-mono text-[11px] font-semibold"
              style={{ color: accentColor }}
            >
              {q.drop}
            </p>
          </div>
        ))}
      </div>
    );
  }

  if (moduleId === "race-day") {
    return <LightsOutReactionMini accentColor={accentColor} />;
  }

  if (moduleId === "strategy") {
    const compounds = [
      { code: "S", name: "Soft", color: "#ef4444", note: "Fastest · High Wear" },
      {
        code: "M",
        name: "Medium",
        color: "#eab308",
        note: "Balanced All-Rounder",
      },
      { code: "H", name: "Hard", color: "#f4f4f5", note: "Longest Life · Slower" },
      { code: "I", name: "Inter", color: "#22c55e", note: "Light Rain / Damp" },
      {
        code: "W",
        name: "Wet",
        color: "#3b82f6",
        note: "Heavy Standing Water",
      },
    ];
    return (
      <div className="glass-card rounded-2xl p-4 sm:p-5">
        <p className="font-mono text-[10px] uppercase tracking-wider text-zinc-400">
          5 Pirelli Tire Sidewall Colors (Dry Race = Must Use 2 Different Dry Sets)
        </p>
        <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-5">
          {compounds.map((c) => (
            <div
              key={c.code}
              className="flex flex-col items-start rounded-xl border border-white/10 bg-black/50 p-3"
            >
              <div className="flex items-center gap-2">
                <span
                  className="inline-flex h-6 w-6 items-center justify-center rounded-full border-2 font-mono text-xs font-black text-white"
                  style={{ borderColor: c.color }}
                >
                  {c.code}
                </span>
                <span className="text-sm font-bold text-white">{c.name}</span>
              </div>
              <span className="mt-1.5 text-[11px] text-zinc-400">{c.note}</span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (moduleId === "overtaking") {
    return (
      <div className="grid gap-3 md:grid-cols-2">
        <div className="rounded-2xl border border-emerald-400/25 bg-emerald-500/10 p-4">
          <p className="font-mono text-xs font-bold text-emerald-300">
            Within 1.000s at Detection Line → DRS ON
          </p>
          <p className="mt-1.5 text-xs leading-relaxed text-zinc-300">
            Rear wing upper flap opens flat in the activation zone (+15–20 km/h
            top speed). Snaps shut the instant the driver brakes.
          </p>
        </div>
        <div className="glass-card rounded-2xl p-4">
          <p className="font-mono text-xs font-bold text-zinc-200">
            White Track Boundary Rule
          </p>
          <p className="mt-1.5 text-xs leading-relaxed text-zinc-300">
            Keep at least one tire touching the white line. All 4 wheels beyond
            it = lap deleted in Quali, 4 strikes = 5s race penalty.
          </p>
        </div>
      </div>
    );
  }

  if (moduleId === "flags-penalties") {
    const flags = [
      { label: "Green", color: "#22c55e", text: "All Clear" },
      { label: "Yellow", color: "#eab308", text: "No Overtaking" },
      { label: "Red", color: "#ef4444", text: "Session Stopped" },
      { label: "Blue", color: "#3b82f6", text: "Let Leader Pass" },
      { label: "B&W", color: "#a1a1aa", text: "Final Warning" },
      { label: "Black", color: "#18181b", text: "Disqualified" },
    ];
    return (
      <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-6">
        {flags.map((f) => (
          <div
            key={f.label}
            className="rounded-xl border border-white/10 bg-black/50 p-3 text-center"
          >
            <div
              className="mx-auto h-3.5 w-full rounded-sm border border-white/20"
              style={{ backgroundColor: f.color }}
            />
            <p className="mt-2 text-xs font-bold text-white">{f.label}</p>
            <p className="text-[11px] text-zinc-400">{f.text}</p>
          </div>
        ))}
      </div>
    );
  }

  if (moduleId === "watch-guide") {
    const pts = [25, 18, 15, 12, 10, 8, 6, 4, 2, 1];
    return (
      <div className="space-y-3">
        <div className="glass-card rounded-2xl p-4">
          <p className="font-mono text-[10px] uppercase tracking-wider text-zinc-400">
            Top 10 Grand Prix Points Per Finish Position (P11–Back = 0 pts)
          </p>
          <div className="mt-2.5 grid grid-cols-5 gap-2 sm:grid-cols-10">
            {pts.map((pt, i) => (
              <div
                key={i + 1}
                className="rounded-lg border border-white/10 bg-black/50 py-2 text-center"
              >
                <p className="font-mono text-[10px] text-zinc-500">
                  P{i + 1}
                </p>
                <p
                  className="font-mono text-sm font-bold"
                  style={{ color: i === 0 ? accentColor : "#ffffff" }}
                >
                  {pt}
                </p>
              </div>
            ))}
          </div>
        </div>
        <div className="grid grid-cols-3 gap-3 text-center text-xs">
          <div className="rounded-xl border border-purple-500/35 bg-purple-500/15 px-3 py-2.5">
            <span className="font-bold text-purple-300">PURPLE</span>
            <p className="text-[11px] text-zinc-300">Fastest of Everyone</p>
          </div>
          <div className="rounded-xl border border-emerald-500/35 bg-emerald-500/15 px-3 py-2.5">
            <span className="font-bold text-emerald-300">GREEN</span>
            <p className="text-[11px] text-zinc-300">Driver Personal Best</p>
          </div>
          <div className="rounded-xl border border-yellow-500/35 bg-yellow-500/15 px-3 py-2.5">
            <span className="font-bold text-yellow-300">YELLOW</span>
            <p className="text-[11px] text-zinc-300">Slower Than Best</p>
          </div>
        </div>
      </div>
    );
  }

  return null;
}

function TopicCard({
  topic,
  prefix,
  accentColor,
}: {
  topic: NewToF1Topic;
  prefix: string;
  accentColor: string;
}) {
  return (
    <article className="glass-card flex flex-col justify-between rounded-3xl p-5 sm:p-6">
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-mono text-[11px] font-bold text-zinc-500">
            {prefix}
          </span>
          {topic.badge && (
            <span
              className="rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider"
              style={{
                borderColor: `${accentColor}45`,
                backgroundColor: `${accentColor}16`,
                color: accentColor,
              }}
            >
              {topic.badge}
            </span>
          )}
        </div>

        <h4 className="mt-2.5 font-display text-lg font-bold text-white sm:text-xl">
          {topic.title}
        </h4>

        <p className="mt-2.5 text-sm leading-relaxed text-zinc-300">
          {topic.explanation}
        </p>

        {topic.examples && topic.examples.length > 0 && (
          <ul className="mt-3.5 space-y-1.5 rounded-2xl border border-white/10 bg-black/45 p-4">
            {topic.examples.map((ex, i) => (
              <li
                key={i}
                className="flex items-start gap-2 text-xs leading-relaxed text-zinc-200"
              >
                <CheckCircle2
                  className="mt-0.5 h-3.5 w-3.5 shrink-0"
                  style={{ color: accentColor }}
                />
                <span>{ex}</span>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div
        className="mt-4 flex items-start gap-2.5 rounded-2xl border p-3.5"
        style={{
          borderColor: `${accentColor}35`,
          backgroundColor: `${accentColor}0d`,
        }}
      >
        <Lightbulb
          className="mt-0.5 h-4 w-4 shrink-0"
          style={{ color: accentColor }}
        />
        <p className="text-xs leading-relaxed text-zinc-200">
          <span className="font-semibold text-white">Key Takeaway: </span>
          {topic.keyTakeaway}
        </p>
      </div>
    </article>
  );
}

const MODULE_ICONS: Record<string, typeof BookOpen> = {
  basics: Compass,
  weekend: Timer,
  qualifying: Zap,
  "race-day": Flag,
  strategy: Gauge,
  overtaking: Sparkles,
  "flags-penalties": HelpCircle,
  "watch-guide": Trophy,
};

export function NewToF1Section() {
  const { selectedTeam, openPageView } = useTeamTheme();
  const [activeModuleId, setActiveModuleId] = useState(
    NEW_TO_F1_MODULES[0].id
  );
  const [query, setQuery] = useState("");

  const activeIndex = useMemo(() => {
    const idx = NEW_TO_F1_MODULES.findIndex((m) => m.id === activeModuleId);
    return idx >= 0 ? idx : 0;
  }, [activeModuleId]);

  const activeModule: NewToF1Module = NEW_TO_F1_MODULES[activeIndex];

  const searchMatches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return null;
    const results: Array<{
      module: NewToF1Module;
      topic: NewToF1Topic;
      topicIndex: number;
    }> = [];
    NEW_TO_F1_MODULES.forEach((mod) => {
      mod.topics.forEach((topic, tIdx) => {
        const haystack = [
          mod.title,
          topic.title,
          topic.badge ?? "",
          topic.explanation,
          topic.keyTakeaway,
          ...(topic.examples ?? []),
        ]
          .join(" ")
          .toLowerCase();
        if (haystack.includes(q)) {
          results.push({ module: mod, topic, topicIndex: tIdx });
        }
      });
    });
    return results;
  }, [query]);

  const selectModule = (id: string) => {
    setQuery("");
    setActiveModuleId(id);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const ActiveIcon = MODULE_ICONS[activeModule.id] ?? BookOpen;
  const jumpLinks = MODULE_JUMP_MAP[activeModule.id] ?? [];

  return (
    <section
      id="new-to-f1"
      aria-label="New to Formula 1 Complete Beginner Guide"
      className="relative min-h-screen bg-[#050505] py-12 sm:py-16"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        {/* Page Header + Search */}
        <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
          <div>
            <span
              className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.22em]"
              style={{ color: selectedTeam.accentColor }}
            >
              <BookOpen className="h-3.5 w-3.5" />
              Beginner Masterclass · Zero Knowledge Needed
            </span>
            <h1 className="mt-2 font-display text-3xl font-bold tracking-[-0.03em] text-white sm:text-5xl">
              New to Formula 1? Complete Guide.
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-zinc-400 sm:text-base">
              Everything from what F1 actually is, Q1/Q2/Q3 Qualifying, and Pole
              Position to Lights Out, Undercut strategy, flags, and how to read
              the live TV screen.
            </p>
          </div>

          <div className="relative w-full lg:w-96">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search: pole position, Q1, undercut, yellow flag..."
              className="w-full rounded-full border border-white/15 bg-white/[0.04] py-2.5 pl-10 pr-10 text-xs text-white placeholder:text-zinc-500 focus:border-white/35 focus:outline-none sm:text-sm"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded p-1 text-zinc-400 hover:text-white"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* 8-Lesson Selector Tabs */}
        <div className="no-scrollbar mt-8 flex gap-2 overflow-x-auto pb-2">
          {NEW_TO_F1_MODULES.map((mod) => {
            const isActive = !searchMatches && mod.id === activeModule.id;
            return (
              <button
                key={mod.id}
                type="button"
                onClick={() => selectModule(mod.id)}
                className={`flex shrink-0 items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold transition ${
                  isActive
                    ? "text-white"
                    : "border-white/10 bg-white/[0.03] text-zinc-400 hover:border-white/25 hover:text-zinc-200"
                }`}
                style={
                  isActive
                    ? {
                        borderColor: selectedTeam.accentColor,
                        backgroundColor: `${selectedTeam.accentColor}26`,
                      }
                    : undefined
                }
              >
                <span
                  className="font-mono text-[11px] font-bold"
                  style={
                    isActive ? { color: selectedTeam.accentColor } : undefined
                  }
                >
                  {mod.number}
                </span>
                <span>{mod.title.split(":")[0].split(",")[0]}</span>
              </button>
            );
          })}
        </div>

        {/* Body Content */}
        <div className="mt-8">
          {searchMatches ? (
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <p className="font-mono text-xs text-zinc-400 sm:text-sm">
                  Found{" "}
                  <span className="font-bold text-white">
                    {searchMatches.length}
                  </span>{" "}
                  {searchMatches.length === 1 ? "lesson" : "lessons"} matching
                  &ldquo;{query.trim()}&rdquo;
                </p>
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  className="text-xs font-semibold hover:underline"
                  style={{ color: selectedTeam.accentColor }}
                >
                  Back to Lessons
                </button>
              </div>

              {searchMatches.length === 0 ? (
                <div className="glass-card rounded-3xl p-10 text-center">
                  <p className="text-base font-semibold text-white">
                    No exact beginner topic matched &ldquo;{query}&rdquo;.
                  </p>
                  <p className="mt-1.5 text-xs text-zinc-400 sm:text-sm">
                    Try keywords like <span className="text-zinc-200">pole</span>,{" "}
                    <span className="text-zinc-200">DRS</span>,{" "}
                    <span className="text-zinc-200">pit stop</span>,{" "}
                    <span className="text-zinc-200">flag</span>,{" "}
                    <span className="text-zinc-200">points</span>, or{" "}
                    <span className="text-zinc-200">formation lap</span>.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                  {searchMatches.map(({ module, topic, topicIndex }) => (
                    <div
                      key={`${module.id}-${topic.title}`}
                      className="flex flex-col space-y-2"
                    >
                      <button
                        type="button"
                        onClick={() => selectModule(module.id)}
                        className="self-start font-mono text-[11px] uppercase tracking-wider hover:underline"
                        style={{ color: selectedTeam.accentColor }}
                      >
                        Lesson {module.number} · {module.title} →
                      </button>
                      <TopicCard
                        topic={topic}
                        prefix={`${module.number}.${topicIndex + 1}`}
                        accentColor={selectedTeam.accentColor}
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-6">
              {/* Lesson Hero Banner */}
              <div
                className="rounded-3xl border p-6 sm:p-8"
                style={{
                  borderColor: `${selectedTeam.accentColor}40`,
                  background: `linear-gradient(135deg, ${selectedTeam.accentColor}1c 0%, rgba(16,16,22,0.92) 70%)`,
                }}
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <span
                      className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/15 bg-black/50"
                      style={{ color: selectedTeam.accentColor }}
                    >
                      <ActiveIcon className="h-4 w-4" />
                    </span>
                    <span className="font-mono text-xs uppercase tracking-[0.2em] text-zinc-300">
                      Lesson {activeModule.number} of{" "}
                      {String(NEW_TO_F1_MODULES.length).padStart(2, "0")}
                    </span>
                  </div>
                  <span className="rounded-full border border-white/15 bg-black/40 px-3 py-1 font-mono text-xs text-zinc-300">
                    {activeModule.readTime}
                  </span>
                </div>

                <h2 className="mt-4 font-display text-2xl font-bold text-white sm:text-4xl">
                  {activeModule.title}
                </h2>
                <p className="mt-1.5 text-sm text-zinc-300 sm:text-base">
                  {activeModule.tagline}
                </p>
              </div>

              {/* Interactive Visual Reference Widget */}
              <ModuleVisualAid
                moduleId={activeModule.id}
                accentColor={selectedTeam.accentColor}
              />

              {/* Detailed Topic Grid */}
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                {activeModule.topics.map((topic, idx) => (
                  <TopicCard
                    key={topic.title}
                    topic={topic}
                    prefix={`${activeModule.number}.${idx + 1}`}
                    accentColor={selectedTeam.accentColor}
                  />
                ))}
              </div>

              {/* Quick Jumps + Prev/Next Lesson Controls */}
              <div className="glass-card flex flex-col justify-between gap-4 rounded-3xl p-5 sm:flex-row sm:items-center sm:p-6">
                <div className="space-y-2">
                  <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-zinc-400">
                    Explore Related Interactive Views
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {jumpLinks.map((jump) => (
                      <button
                        key={jump.sectionId + jump.label}
                        type="button"
                        onClick={() => openPageView(jump.sectionId)}
                        className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.05] px-3.5 py-1.5 text-xs font-medium text-white transition hover:bg-white/15"
                      >
                        <span>{jump.label}</span>
                        <ArrowRight
                          className="h-3 w-3"
                          style={{ color: selectedTeam.accentColor }}
                        />
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-2.5">
                  <button
                    type="button"
                    disabled={activeIndex === 0}
                    onClick={() =>
                      selectModule(NEW_TO_F1_MODULES[activeIndex - 1].id)
                    }
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-xs font-semibold text-zinc-200 transition hover:bg-white/15 disabled:cursor-not-allowed disabled:opacity-35"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" />
                    <span>Previous Lesson</span>
                  </button>

                  {activeIndex < NEW_TO_F1_MODULES.length - 1 ? (
                    <button
                      type="button"
                      onClick={() =>
                        selectModule(NEW_TO_F1_MODULES[activeIndex + 1].id)
                      }
                      className="inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold text-white transition hover:brightness-110"
                      style={{ backgroundColor: selectedTeam.accentColor }}
                    >
                      <span>
                        Next:{" "}
                        {NEW_TO_F1_MODULES[activeIndex + 1].title
                          .split(":")[0]
                          .split(",")[0]}
                      </span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => openPageView("glossary-quiz")}
                      className="inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold text-white transition hover:brightness-110"
                      style={{ backgroundColor: selectedTeam.accentColor }}
                    >
                      <span>Take the Rookie Quiz</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
