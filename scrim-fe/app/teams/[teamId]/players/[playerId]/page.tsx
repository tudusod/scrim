import { PlayerProfile } from "@/components/PlayerProfile";

export default async function PlayerPage({
    params,
}: {
    params: Promise<{ teamId: string; playerId: string }>;
}) {
    const { teamId, playerId } = await params;
    return <PlayerProfile teamId={teamId} playerId={playerId} />;
}
