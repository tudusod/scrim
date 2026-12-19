import { PlayerProfile } from "@/components/PlayerProfile";

export default async function MyTeamPlayerPage({
    params,
}: {
    params: Promise<{ teamId: string; playerId: string }>;
}) {
    const { teamId, playerId } = await params;
    return <PlayerProfile teamId={teamId} playerId={playerId} fromMyTeam />;
}
