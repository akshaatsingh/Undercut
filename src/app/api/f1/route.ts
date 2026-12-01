import { NextRequest, NextResponse } from "next/server";
import { fetchStandingsForSeason } from "@/lib/f1Api";

export async function GET(request: NextRequest) {
  const season = request.nextUrl.searchParams.get("season") ?? "current";
  const forceRefresh = request.nextUrl.searchParams.get("refresh") === "1";
  const payload = await fetchStandingsForSeason(season, forceRefresh);
  return NextResponse.json(payload, {
    headers: {
      "Cache-Control": forceRefresh
        ? "no-store"
        : "public, s-maxage=60, stale-while-revalidate=120",
    },
  });
}
