import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { GraduationCap, MailPlus, School, UsersRound } from "lucide-react";
import { CardAvatar } from "@/components/CardAvatar";
import { InviteForm, type TeamInvitation } from "@/components/InviteForm";
import { JoinTeamForm } from "@/components/JoinTeamForm";
import { MatchActivity } from "@/components/MatchActivity";
import { PlayerCards } from "@/components/PlayerCards";
import { TeamForm } from "@/components/TeamForm";
import { apiBase, getCurrentUser, sessionCookie } from "@/lib/auth";
import type { RosterPlayer } from "@/lib/teams";

type Player = Omit<RosterPlayer, "_id"> & { id: string };
type Team = {
    _id: string;
    name: string;
    school: string;
    schoolLogo?: string;
    coachName?: string;
    players?: Player[];
    invitations?: TeamInvitation[];
};

function TeamRoster({ team, isCoach }: { team: Team; isCoach: boolean }) {
    const players = team.players ?? [];
    const invitations = (team.invitations ?? []).filter(
        (invite) => invite.status !== "used"
    );

    return (
        <article className="grid min-w-0 gap-4">
            <header className="rounded-3xl border border-line bg-ink p-5 sm:p-8">
                <CardAvatar
                    image={team.schoolLogo}
                    teamId={team._id}
                    editable={isCoach}
                >
                    <h2 className="font-display text-xl font-bold [overflow-wrap:anywhere] sm:text-3xl">
                        {team.name}
                    </h2>
                    <div className="mt-3 flex flex-wrap gap-x-6 gap-y-2 text-sm text-mute">
                        <p className="flex min-w-0 items-start gap-2">
                            <School
                                size={16}
                                className="mt-0.5 shrink-0"
                                aria-hidden="true"
                            />
                            <span className="[overflow-wrap:anywhere]">
                                {team.school}
                            </span>
                        </p>
                        {team.coachName && (
                            <p className="flex min-w-0 items-start gap-2">
                                <GraduationCap
                                    size={17}
                                    className="mt-0.5 shrink-0"
                                    aria-hidden="true"
                                />
                                <span className="[overflow-wrap:anywhere]">
                                    Дасгалжуулагч{" — "}
                                    <span className="font-semibold text-white">
                                        {team.coachName}
                                    </span>
                                </span>
                            </p>
                        )}
                    </div>
                </CardAvatar>
            </header>
            <section
                id={`roster-${team._id}`}
                className="min-w-0 scroll-mt-24 rounded-3xl border border-line bg-ink p-5 sm:p-7"
            >
                <h3 className="flex items-center gap-2 font-display text-lg font-bold">
                    <UsersRound
                        size={20}
                        className="text-flame-soft"
                        aria-hidden="true"
                    />
                    Тоглогчид
                    <span className="rounded-full bg-white/5 px-2.5 py-0.5 font-sans text-xs font-semibold text-mute">
                        {players.length}
                    </span>
                </h3>
                {players.length ? (
                    <PlayerCards
                        players={players.map(({ id, ...player }) => ({
                            ...player,
                            _id: id,
                        }))}
                        teamId={team._id}
                        fromMyTeam
                    />
                ) : (
                    <p className="mt-5 rounded-2xl border border-dashed border-line px-4 py-5 text-sm text-mute">
                        Одоогоор тоглогч элсээгүй байна.
                    </p>
                )}
            </section>
            {isCoach && (
                <section className="min-w-0 rounded-3xl border border-line bg-ink p-5 sm:p-7">
                    <h3 className="flex items-center gap-2 font-display text-lg font-bold">
                        <MailPlus
                            size={20}
                            className="text-flame-soft"
                            aria-hidden="true"
                        />
                        Багийн урилга
                    </h3>
                    <InviteForm teamId={team._id} invitations={invitations} />
                </section>
            )}
        </article>
    );
}

export default async function MyTeamPage() {
    const user = await getCurrentUser();
    if (!user) redirect("/login");

    const isCoach = user.role === "coach";
    const token = (await cookies()).get(sessionCookie)?.value;
    const response = await fetch(
        `${apiBase}/teams${isCoach ? "" : "/joined"}`,
        {
            headers: { Authorization: `Bearer ${token}` },
            cache: "no-store",
            signal: AbortSignal.timeout(8000),
        }
    ).catch(() => null);
    const teams: Team[] = response?.ok ? await response.json() : [];
    const canShowJoinForm = response?.ok && !isCoach && teams.length === 0;

    return (
        <>
            <div
                className={`mt-7 grid items-start gap-6 sm:mt-9 ${canShowJoinForm ? "md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]" : ""}`}
            >
                <div className="grid min-w-0 gap-6">
                    {!response?.ok && (
                        <p
                            role="status"
                            className="rounded-xl border border-line bg-ink p-5 text-mute"
                        >
                            Багуудыг ачаалж чадсангүй.
                        </p>
                    )}
                    {teams.map((team) => (
                        <TeamRoster
                            key={team._id}
                            team={team}
                            isCoach={isCoach}
                        />
                    ))}
                    {response?.ok && teams.length === 0 && (
                        <section className="rounded-3xl border border-line bg-ink p-5 sm:p-7">
                            {isCoach ? (
                                <>
                                    <h2 className="font-display text-xl font-bold">
                                        Баг бүртгүүлэх
                                    </h2>
                                    <div className="max-w-md">
                                        <TeamForm />
                                    </div>
                                </>
                            ) : (
                                <p className="text-mute">
                                    Одоогоор багт элсээгүй байна.
                                </p>
                            )}
                        </section>
                    )}
                </div>
                {canShowJoinForm && (
                    <aside className="rounded-3xl border border-line bg-ink p-5 sm:p-7">
                        <h2 className="font-display text-xl font-bold">
                            Багт элсэх
                        </h2>
                        <JoinTeamForm />
                    </aside>
                )}
            </div>
            {isCoach && (
                <Suspense
                    fallback={
                        <section
                            id="match-activity"
                            className="mt-9 scroll-mt-24"
                            aria-labelledby="match-activity-heading"
                        >
                            <h2
                                id="match-activity-heading"
                                className="font-display text-2xl font-bold"
                            >
                                Тоглолтын хүсэлтүүд
                            </h2>
                            <div
                                role="status"
                                className="mt-4 grid gap-4 md:grid-cols-2"
                            >
                                <span className="sr-only">
                                    Тоглолтын хүсэлтүүдийг ачаалж байна…
                                </span>
                                <div
                                    aria-hidden="true"
                                    className="h-24 rounded-2xl border border-line bg-ink motion-safe:animate-pulse"
                                />
                                <div
                                    aria-hidden="true"
                                    className="h-24 rounded-2xl border border-line bg-ink motion-safe:animate-pulse"
                                />
                            </div>
                        </section>
                    }
                >
                    <MatchActivity />
                </Suspense>
            )}
        </>
    );
}
