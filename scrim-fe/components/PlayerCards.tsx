import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { PlayerPortrait } from "@/components/PlayerPortrait";
import type { RosterPlayer } from "@/lib/teams";

export function PlayerCards({
    players,
    teamId,
    fromMyTeam = false,
}: {
    players: RosterPlayer[];
    teamId: string;
    fromMyTeam?: boolean;
}) {
    const basePath = fromMyTeam ? "/my-team" : "/teams";

    return (
        <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
            {players.map((player) => (
                <li
                    key={player._id}
                    className="min-w-0 overflow-hidden rounded-2xl border border-line bg-ink transition-colors focus-within:border-white/35 hover:border-white/35"
                >
                    <Link
                        href={`${basePath}/${teamId}/players/${player._id}`}
                        className="group relative isolate flex min-h-52 flex-col justify-end focus-visible:outline-offset-[-3px] sm:min-h-64"
                    >
                        <PlayerPortrait
                            player={player}
                            teamId={teamId}
                            sizes="(min-width: 640px) 220px, 50vw"
                        />
                        <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-0 bg-linear-to-t from-black via-black/20 to-transparent"
                        />
                        {player.jerseyNumber && (
                            <span className="absolute left-2 top-2 rounded-lg bg-black/70 px-2 py-1 text-xs font-bold text-white sm:left-3 sm:top-3 sm:text-sm">
                                #{player.jerseyNumber}
                            </span>
                        )}
                        <div className="relative min-w-0 p-3 sm:p-4">
                            <h3 className="text-sm font-bold leading-snug [overflow-wrap:anywhere] sm:text-base">
                                {player.name || "Нэр оруулаагүй"}
                            </h3>
                            <div className="mt-1 flex min-h-4 items-center justify-between gap-2">
                                <span className="text-xs font-medium text-white/80">
                                    {player.position}
                                </span>
                                <ArrowUpRight
                                    size={15}
                                    className="shrink-0 text-white/70 group-hover:text-white"
                                    aria-hidden="true"
                                />
                            </div>
                        </div>
                    </Link>
                </li>
            ))}
        </ul>
    );
}
