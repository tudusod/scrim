import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Shield } from "lucide-react";
import { PlayerCards } from "@/components/PlayerCards";
import {
    fetchTeamResource,
    validTeamId,
    type DirectoryTeam,
    type RosterPlayer,
} from "@/lib/teams";

export default async function TeamDetail({
    params,
}: {
    params: Promise<{ teamId: string }>;
}) {
    const { teamId } = await params;
    if (!validTeamId(teamId)) notFound();

    const [teamResponse, rosterResponse] = await Promise.all([
        fetchTeamResource(`directory/${teamId}`),
        fetchTeamResource(`${teamId}/roster`, true),
    ]);
    if (teamResponse.status === 404) notFound();
    const team: DirectoryTeam | null = teamResponse.ok
        ? await teamResponse.json()
        : null;
    const players: RosterPlayer[] | null = rosterResponse.ok
        ? await rosterResponse.json()
        : null;

    return (
        <section className="mx-auto min-h-[65vh] max-w-6xl px-4 py-10 sm:px-8 sm:py-14">
            <Link
                href="/teams"
                className="inline-flex items-center gap-2 rounded-lg text-sm font-semibold text-mute hover:text-white"
            >
                <ArrowLeft size={16} aria-hidden="true" /> Бүх баг
            </Link>
            {team ? (
                <>
                    <header className="mt-5 flex items-center gap-5 rounded-3xl border border-line bg-ink p-5 sm:p-8">
                        <div className="relative grid size-20 shrink-0 place-items-center overflow-hidden rounded-full border border-line bg-court text-mute sm:size-24">
                            {team.hasLogo ? (
                                <Image
                                    src={`/teams/${teamId}/logo`}
                                    alt=""
                                    fill
                                    sizes="96px"
                                    unoptimized
                                    className="object-cover"
                                />
                            ) : (
                                <Shield size={34} aria-hidden="true" />
                            )}
                        </div>
                        <div className="min-w-0 [overflow-wrap:anywhere]">
                            <h1 className="font-display text-2xl font-bold tracking-tight sm:text-4xl">
                                {team.name}
                            </h1>
                            <p className="mt-2 text-sm text-mute sm:text-base">
                                {team.school}
                            </p>
                        </div>
                    </header>
                    <section className="mt-8" aria-labelledby="roster-heading">
                        <h2
                            id="roster-heading"
                            className="flex items-center gap-2 font-display text-xl font-bold sm:text-2xl"
                        >
                            Тоглогчид
                            {players && (
                                <span className="rounded-full border border-line px-2.5 py-1 font-sans text-xs text-mute">
                                    {players.length}
                                </span>
                            )}
                        </h2>
                        {players?.length ? (
                            <PlayerCards players={players} teamId={teamId} />
                        ) : (
                            <div className="mt-4 rounded-2xl border border-line bg-ink p-5 text-sm text-mute">
                                {players ? (
                                    "Одоогоор тоглогч элсээгүй байна."
                                ) : rosterResponse.status === 401 ? (
                                    <Link
                                        href="/login"
                                        className="font-semibold text-white hover:underline"
                                    >
                                        Багийн бүрэлдэхүүн үзэхийн тулд нэвтрэх
                                    </Link>
                                ) : rosterResponse.status === 403 ? (
                                    "Тоглогчдын бүрэлдэхүүнийг тухайн багийн гишүүд үзэх боломжтой."
                                ) : (
                                    "Тоглогчдын бүрэлдэхүүнийг ачаалж чадсангүй."
                                )}
                            </div>
                        )}
                    </section>
                </>
            ) : (
                <p
                    role="status"
                    className="mt-5 rounded-2xl border border-line bg-ink p-5 text-mute"
                >
                    Багийн мэдээллийг ачаалж чадсангүй.
                </p>
            )}
        </section>
    );
}
