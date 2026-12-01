import { notFound } from "next/navigation";
import { TEAMS_DATA } from "@/lib/data";
import { TeamDetailClient } from "@/components/sections/TeamDetailClient";

export function generateStaticParams() {
  return TEAMS_DATA.map((team) => ({ id: team.id }));
}

export default async function TeamDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const team = TEAMS_DATA.find((t) => t.id === id);

  if (!team) {
    notFound();
  }

  return <TeamDetailClient team={team} />;
}
