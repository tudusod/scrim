import Image from "next/image";
import type { RosterPlayer } from "@/lib/teams";

export function PlayerPortrait({
    player,
    teamId,
    sizes,
}: {
    player: RosterPlayer;
    teamId: string;
    sizes: string;
}) {
    const initials = player.name
        ?.trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((part) => Array.from(part)[0])
        .join("")
        .toUpperCase();
    return (
        <div className="absolute inset-0 grid place-items-center overflow-hidden bg-[radial-gradient(ellipse_at_top_left,#34394a,#141621_75%)]">
            <span
                aria-hidden="true"
                className="grid size-20 place-items-center rounded-full border border-white/10 bg-white/5 font-display text-2xl font-bold text-white/70"
            >
                {initials || "—"}
            </span>
            {player.hasPhoto && (
                <Image
                    src={`/teams/${teamId}/players/${player._id}/photo`}
                    alt=""
                    fill
                    sizes={sizes}
                    unoptimized
                    className="object-cover object-center"
                />
            )}
        </div>
    );
}
