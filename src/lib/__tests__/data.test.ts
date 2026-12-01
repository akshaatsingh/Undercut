import { describe, expect, it } from "vitest";
import {
  CAR_PARTS,
  NEW_TO_F1_MODULES,
  SITE_SECTIONS,
  TEAMS_DATA,
  TRACKS_DATA,
  formatUsd,
  getCarCostBreakdown,
} from "@/lib/data";
import { getTeamModelPath } from "@/lib/rb22Loader";

describe("curated datasets and domain helpers", () => {
  it("computes 13-part cost breakdown sorted descending and formats USD amounts", () => {
    expect(CAR_PARTS).toHaveLength(13);

    const { groups, totalUsd } = getCarCostBreakdown();
    expect(groups).toHaveLength(4);

    const summedFromParts = CAR_PARTS.reduce(
      (sum, part) => sum + part.estimatedCostUsd,
      0
    );
    expect(totalUsd).toBe(summedFromParts);

    for (let i = 1; i < groups.length; i++) {
      expect(groups[i - 1].totalUsd).toBeGreaterThanOrEqual(groups[i].totalUsd);
    }

    expect(formatUsd(12_500_000)).toBe("$12.50M");
    expect(formatUsd(175_000)).toBe("$175,000");
  });

  it("includes all 10 F1 teams with valid hex colors, personnel, and 3D model paths", () => {
    expect(TEAMS_DATA).toHaveLength(10);

    for (const team of TEAMS_DATA) {
      expect(team.accentColor).toMatch(/^#[0-9A-Fa-f]{6}$/);
      expect(team.personnel.length).toBeGreaterThan(0);
    }

    expect(getTeamModelPath("red-bull")).toBe("/models/rb22.glb");
    expect(getTeamModelPath("ferrari")).toBe("/models/ferrari.glb");
    expect(getTeamModelPath("mclaren")).toBe("/models/mclaren.glb");
    expect(getTeamModelPath("mercedes")).toBe("/models/mercedes.glb");
    expect(getTeamModelPath("sauber-audi")).toBe("/models/sauber-audi.glb");
    expect(getTeamModelPath("unknown-team")).toBe("/models/rb22.glb");
  });

  it("contains 24 global circuits with valid coordinates and 8 beginner modules", () => {
    expect(TRACKS_DATA).toHaveLength(24);
    for (const track of TRACKS_DATA) {
      expect(track.lat).toBeGreaterThanOrEqual(-90);
      expect(track.lat).toBeLessThanOrEqual(90);
      expect(track.lng).toBeGreaterThanOrEqual(-180);
      expect(track.lng).toBeLessThanOrEqual(180);
    }

    expect(NEW_TO_F1_MODULES).toHaveLength(8);
  });

  it("registers core in-page views in site sections metadata", () => {
    const ids = new Set(SITE_SECTIONS.map((section) => section.id));
    expect(ids.has("hero")).toBe(true);
    expect(ids.has("new-to-f1")).toBe(true);
    expect(ids.has("team-dossier")).toBe(true);
    expect(ids.has("standings")).toBe(true);
  });
});
