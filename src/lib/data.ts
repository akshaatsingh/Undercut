import carPartsRaw from "@/data/car-parts.json";
import sectionsRaw from "@/data/sections.json";
import f1IntroRaw from "@/data/f1-60s.json";
import steeringWheelRaw from "@/data/steering-wheel.json";
import tiresRaw from "@/data/tires.json";
import tracksRaw from "@/data/tracks.json";
import driversRaw from "@/data/drivers.json";
import teamsRaw from "@/data/teams.json";
import historyRaw from "@/data/history.json";
import presentFutureRaw from "@/data/present-future.json";
import glossaryQuizRaw from "@/data/glossary-quiz.json";
import newToF1Raw from "@/data/new-to-f1.json";

import type {
  CarPartSpec,
  CostCategory,
  DriverSpec,
  F1IntroStep,
  GlossaryQuizData,
  HistoryData,
  NewToF1Module,
  PresentFutureData,
  SiteSectionMeta,
  SteeringWheelData,
  TeamSpec,
  TiresData,
  TrackSpec,
} from "@/types/f1";

export const CAR_PARTS: CarPartSpec[] = carPartsRaw as CarPartSpec[];
export const SITE_SECTIONS: SiteSectionMeta[] = sectionsRaw as SiteSectionMeta[];
export const F1_60S_STEPS: F1IntroStep[] = f1IntroRaw as F1IntroStep[];
export const STEERING_WHEEL_DATA: SteeringWheelData =
  steeringWheelRaw as SteeringWheelData;
export const TIRES_DATA: TiresData = tiresRaw as TiresData;
export const TRACKS_DATA: TrackSpec[] = tracksRaw as TrackSpec[];
export const DRIVERS_DATA: DriverSpec[] = driversRaw as DriverSpec[];
export const TEAMS_DATA: TeamSpec[] = teamsRaw as TeamSpec[];
export const HISTORY_DATA: HistoryData = historyRaw as HistoryData;
export const PRESENT_FUTURE_DATA: PresentFutureData =
  presentFutureRaw as PresentFutureData;
export const GLOSSARY_QUIZ_DATA: GlossaryQuizData =
  glossaryQuizRaw as GlossaryQuizData;
export const NEW_TO_F1_MODULES: NewToF1Module[] =
  newToF1Raw as NewToF1Module[];

export interface CostBreakdownGroup {
  category: CostCategory;
  totalUsd: number;
  parts: CarPartSpec[];
  color: string;
}

const CATEGORY_COLORS: Record<CostCategory, string> = {
  "Power Unit & Drivetrain": "#E10600",
  "Chassis & Safety": "#F5F5F7",
  "Aerodynamics & Bodywork": "#FF5B4D",
  "Brakes, Suspension & Wheels": "#8E8E93",
};

export function getCarCostBreakdown(): {
  groups: CostBreakdownGroup[];
  totalUsd: number;
} {
  const byCategory = new Map<CostCategory, CarPartSpec[]>();

  for (const part of CAR_PARTS) {
    const existing = byCategory.get(part.category) ?? [];
    existing.push(part);
    byCategory.set(part.category, existing);
  }

  const groups: CostBreakdownGroup[] = Array.from(byCategory.entries())
    .map(([category, parts]) => ({
      category,
      parts,
      totalUsd: parts.reduce((sum, p) => sum + p.estimatedCostUsd, 0),
      color: CATEGORY_COLORS[category],
    }))
    .sort((a, b) => b.totalUsd - a.totalUsd);

  const totalUsd = groups.reduce((sum, g) => sum + g.totalUsd, 0);

  return { groups, totalUsd };
}

export function formatUsd(amount: number): string {
  if (amount >= 1_000_000) {
    return `$${(amount / 1_000_000).toFixed(2)}M`;
  }
  return `$${amount.toLocaleString("en-US")}`;
}
