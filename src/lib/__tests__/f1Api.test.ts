import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

function mockUpstreamJson(url: string) {
  if (url.includes("/driverStandings.json")) {
    return {
      MRData: {
        StandingsTable: {
          season: "2026",
          round: "10",
          StandingsLists: [
            {
              DriverStandings: [
                {
                  position: "1",
                  points: "220",
                  wins: "5",
                  Driver: {
                    code: "VER",
                    givenName: "Max",
                    familyName: "Verstappen",
                  },
                  Constructors: [{ name: "Red Bull Racing" }],
                },
                {
                  position: "2",
                  points: "198",
                  wins: "3",
                  Driver: {
                    code: "HAM",
                    givenName: "Lewis",
                    familyName: "Hamilton",
                  },
                  Constructors: [{ name: "Ferrari" }],
                },
                {
                  position: "3",
                  points: "176",
                  wins: "2",
                  Driver: {
                    code: "NOR",
                    givenName: "Lando",
                    familyName: "Norris",
                  },
                  Constructors: [{ name: "McLaren" }],
                },
              ],
            },
          ],
        },
      },
    };
  }

  if (url.includes("/constructorStandings.json")) {
    return {
      MRData: {
        StandingsTable: {
          season: "2026",
          round: "10",
          StandingsLists: [
            {
              ConstructorStandings: [
                {
                  position: "1",
                  points: "340",
                  wins: "6",
                  Constructor: { name: "Ferrari" },
                },
                {
                  position: "2",
                  points: "312",
                  wins: "4",
                  Constructor: { name: "McLaren" },
                },
              ],
            },
          ],
        },
      },
    };
  }

  if (url.includes("/last/results.json")) {
    return {
      MRData: {
        RaceTable: {
          Races: [
            {
              raceName: "British Grand Prix",
              date: "2026-07-05",
              season: "2026",
              round: "10",
              Circuit: { circuitName: "Silverstone Circuit" },
              Results: [
                {
                  position: "1",
                  Driver: { givenName: "Lewis", familyName: "Hamilton" },
                  Constructor: { name: "Ferrari" },
                  Time: { time: "1:22:10.001" },
                  status: "Finished",
                },
              ],
            },
          ],
        },
      },
    };
  }

  if (url.includes("/next.json")) {
    return {
      MRData: {
        RaceTable: {
          Races: [
            {
              raceName: "Belgian Grand Prix",
              date: "2026-07-26",
              time: "13:00:00Z",
              Circuit: {
                circuitName: "Circuit de Spa-Francorchamps",
                Location: { country: "Belgium" },
              },
            },
          ],
        },
      },
    };
  }

  return [];
}

function createFetchStub(override?: (url: string, init?: RequestInit) => Promise<Response>) {
  return vi.fn(async (input: string | URL | Request, init?: RequestInit) => {
    const url = typeof input === "string" ? input : input.toString();
    if (override) {
      return override(url, init);
    }
    return new Response(JSON.stringify(mockUpstreamJson(url)), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  });
}

describe("f1Api live telemetry & caching", () => {
  beforeEach(() => {
    vi.resetModules();
    vi.restoreAllMocks();
  });

  it("normalizes live Jolpica driver, constructor, race, and progression payloads", async () => {
    const fetchMock = createFetchStub();
    vi.stubGlobal("fetch", fetchMock);

    const { fetchStandingsForSeason } = await import("@/lib/f1Api");
    const result = await fetchStandingsForSeason("2026");

    expect(result.source).toBe("jolpica-live");
    expect(result.season).toBe("2026");
    expect(result.round).toBe("10");
    expect(result.drivers[0]).toMatchObject({
      position: 1,
      driverCode: "VER",
      driverName: "Max Verstappen",
      teamColor: "#3671C6",
      points: 220,
      wins: 5,
    });
    expect(result.constructors[0]).toMatchObject({
      position: 1,
      teamName: "Ferrari",
      teamColor: "#E80020",
    });
    expect(result.latestRace.raceName).toBe("British Grand Prix");
    expect(result.nextRace.country).toBe("Belgium");
    expect(result.progression).toHaveLength(5);
    expect(result.progression[4].round).toBe("R10");
  });

  it("returns in-memory cached payload within TTL without duplicate fetches", async () => {
    const fetchMock = createFetchStub();
    vi.stubGlobal("fetch", fetchMock);

    const { fetchStandingsForSeason } = await import("@/lib/f1Api");
    await fetchStandingsForSeason("current");
    const firstCount = fetchMock.mock.calls.length;

    const second = await fetchStandingsForSeason("current");
    expect(fetchMock.mock.calls.length).toBe(firstCount);
    expect(second.drivers[0].driverCode).toBe("VER");
  });

  it("bypasses cache with no-store when forceRefresh is true", async () => {
    const fetchMock = createFetchStub();
    vi.stubGlobal("fetch", fetchMock);

    const { fetchStandingsForSeason } = await import("@/lib/f1Api");
    await fetchStandingsForSeason("current");
    const beforeRefresh = fetchMock.mock.calls.length;

    await fetchStandingsForSeason("current", true);
    expect(fetchMock.mock.calls.length).toBeGreaterThan(beforeRefresh);

    const refreshInit = fetchMock.mock.calls[beforeRefresh][1];
    expect(refreshInit?.cache).toBe("no-store");
  });

  it("sanitizes invalid season strings safely to 'current'", async () => {
    const fetchMock = createFetchStub();
    vi.stubGlobal("fetch", fetchMock);

    const { fetchStandingsForSeason } = await import("@/lib/f1Api");
    await fetchStandingsForSeason("../../bad-input");

    const requestedUrls = fetchMock.mock.calls.map((c) => String(c[0]));
    expect(
      requestedUrls.some((url) =>
        url.startsWith("https://api.jolpi.ca/ergast/f1/current/")
      )
    ).toBe(true);
    expect(requestedUrls.some((url) => url.includes("bad-input"))).toBe(false);
  });

  it("falls back to SNAPSHOT_FALLBACK when upstream returns empty standings lists", async () => {
    const fetchMock = createFetchStub(async () =>
      new Response(JSON.stringify({ MRData: { StandingsTable: { StandingsLists: [] } } }), {
        status: 200,
      })
    );
    vi.stubGlobal("fetch", fetchMock);

    const { fetchStandingsForSeason } = await import("@/lib/f1Api");
    const result = await fetchStandingsForSeason("2025");

    expect(result.source).toBe("cached-snapshot");
    expect(result.drivers.length).toBeGreaterThan(0);
    expect(result.constructors.length).toBeGreaterThan(0);
  });

  it("handles upstream network rejection gracefully and sets route Cache-Control headers", async () => {
    const fetchMock = createFetchStub(async () => {
      throw new Error("Network down");
    });
    vi.stubGlobal("fetch", fetchMock);

    const { GET } = await import("@/app/api/f1/route");

    const cachedReq = new NextRequest("http://localhost:3000/api/f1?season=current");
    const cachedRes = await GET(cachedReq);
    const cachedBody = await cachedRes.json();

    expect(cachedRes.status).toBe(200);
    expect(cachedBody.source).toBe("cached-snapshot");
    expect(cachedRes.headers.get("Cache-Control")).toBe(
      "public, s-maxage=60, stale-while-revalidate=120"
    );

    const refreshReq = new NextRequest(
      "http://localhost:3000/api/f1?season=current&refresh=1"
    );
    const refreshRes = await GET(refreshReq);
    expect(refreshRes.headers.get("Cache-Control")).toBe("no-store");
  });
});
