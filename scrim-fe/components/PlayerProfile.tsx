import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { PlayerPortrait } from "@/components/PlayerPortrait";
import { RemovePlayerButton } from "@/components/RemovePlayerButton";
import {
    fetchTeamResource,
    validTeamId,
    type DirectoryTeam,
    type RosterPlayer,
} from "@/lib/teams";

const profileFrame =
    "mx-auto min-h-[65vh] max-w-3xl px-4 py-10 sm:px-8 sm:py-14";
const profileCard =
    "mt-5 grid gap-5 rounded-3xl border border-line bg-ink p-5 sm:grid-cols-[auto_minmax(0,1fr)] sm:items-center sm:gap-7 sm:p-7";

export function PlayerProfileLoading() {
    return (
        <section role="status" className={profileFrame}>
            <span className="sr-only">Тоглогчийн мэдээллийг ачаалж байна…</span>
            <div aria-hidden="true" className="motion-safe:animate-pulse">
                <div className="h-5 w-28 rounded bg-white/5" />
                <div className={profileCard}>
                    <div className="size-28 rounded-2xl bg-white/5 sm:size-36" />
                    <div className="grid gap-3">
                        <div className="h-6 w-44 max-w-full rounded bg-white/10" />
                        <div className="h-4 w-28 rounded bg-white/5" />
                        <div className="h-11 w-48 max-w-full rounded-xl bg-white/5" />
                    </div>
                </div>
            </div>
        </section>
    );
}

export async function PlayerProfile({
    teamId,
    playerId,
    fromMyTeam = false,
}: {
    teamId: string;
    playerId: string;
    fromMyTeam?: boolean;
}) {
    if (!validTeamId(teamId) || !validTeamId(playerId)) notFound();

    const [rosterResponse, teamResponse] = await Promise.all([
        fetchTeamResource(`${teamId}/roster/${playerId}`, true),
        fetchTeamResource(`directory/${teamId}`),
    ]);
    if (rosterResponse.status === 404 || teamResponse.status === 404)
        notFound();
    const player: (RosterPlayer & { canManage: boolean }) | null =
        rosterResponse.ok ? await rosterResponse.json() : null;
    const team: DirectoryTeam | null = teamResponse.ok
        ? await teamResponse.json()
        : null;
    const name = player?.name || "Нэр оруулаагүй";
    const stats = [
        ["Дугаар", player?.jerseyNumber ? `#${player.jerseyNumber}` : null],
        ["Байрлал", player?.position],
        ["Өндөр", player?.heightCm ? `${player.heightCm} см` : null],
    ].filter(([, value]) => value);

    return (
        <section className={profileFrame}>
            <Link
                href={
                    fromMyTeam
                        ? `/my-team#roster-${teamId}`
                        : `/teams/${teamId}`
                }
                className="inline-flex items-center gap-2 rounded-lg text-sm font-semibold text-mute hover:text-white"
            >
                <ArrowLeft size={16} aria-hidden="true" />{" "}
                {fromMyTeam ? "Миний баг" : "Багийн бүрэлдэхүүн"}
            </Link>
            {player && team ? (
                <>
                    <article className={profileCard}>
                        <div className="relative isolate aspect-square w-28 overflow-hidden rounded-2xl border border-line sm:w-36">
                            <PlayerPortrait
                                player={player}
                                teamId={teamId}
                                sizes="144px"
                            />
                        </div>
                        <div className="min-w-0 [overflow-wrap:anywhere]">
                            <h1 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">
                                {name}
                            </h1>
                            <div className="mt-2 flex items-center gap-2 text-sm font-medium text-mute">
                                {team.hasLogo && (
                                    <Image
                                        src={`/teams/${teamId}/logo`}
                                        alt=""
                                        width={20}
                                        height={20}
                                        unoptimized
                                        className="size-5 shrink-0 rounded-full bg-court object-cover"
                                    />
                                )}
                                <span>{team.name}</span>
                            </div>
                            {stats.length > 0 && (
                                <dl className="mt-4 flex flex-wrap gap-2">
                                    {stats.map(([label, value]) => (
                                        <div
                                            key={label}
                                            className="grid min-w-16 gap-1 rounded-xl border border-line bg-court/65 px-3 py-2"
                                        >
                                            <dt className="text-xs text-mute">
                                                {label}
                                            </dt>
                                            <dd className="text-sm font-bold tabular-nums">
                                                {value}
                                            </dd>
                                        </div>
                                    ))}
                                </dl>
                            )}
                        </div>
                    </article>
                    {player.canManage && (
                        <div className="mt-4 flex justify-end">
                            <RemovePlayerButton
                                teamId={teamId}
                                playerId={playerId}
                                name={player.name}
                                fromMyTeam={fromMyTeam}
                            />
                        </div>
                    )}
                </>
            ) : (
                <div className="mt-5 rounded-2xl border border-line bg-ink p-5 text-sm text-mute">
                    {rosterResponse.status === 401 ? (
                        <Link
                            href="/login"
                            className="font-semibold text-white hover:underline"
                        >
                            Тоглогчийн мэдээлэл үзэхийн тулд нэвтрэх
                        </Link>
                    ) : rosterResponse.status === 403 ? (
                        "Энэ тоглогчийн мэдээллийг тухайн багийн гишүүд үзэх боломжтой."
                    ) : (
                        "Тоглогчийн мэдээллийг ачаалж чадсангүй."
                    )}
                </div>
            )}
        </section>
    );
}
