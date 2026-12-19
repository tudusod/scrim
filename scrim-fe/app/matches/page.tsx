import Link from "next/link";
import {
    CalendarDays,
    ChevronRight,
    ChevronDown,
    Inbox,
    MapPin,
    Plus,
} from "lucide-react";
import { DateWheelPicker } from "@/components/DateWheelPicker";
import { DeleteMatchButton } from "@/components/DeleteMatchButton";
import {
    MatchActionForm,
    MatchField,
    MatchSelect,
    MatchTeamField,
} from "@/components/MatchActionForm";
import { getCurrentUser } from "@/lib/auth";
import {
    divisionLabels,
    formatMatchTime,
    getMatches,
    teamGenderLabels,
    type MatchActivity,
    type MatchPost,
} from "@/lib/matches";

function OpenMatch({
    post,
    activity,
}: {
    post: MatchPost;
    activity: MatchActivity | null;
}) {
    const own = activity?.teams.some((team) => team._id === post.teamId);
    const eligible = activity?.teams.filter(
        (team) =>
            !activity.sent.some(
                (item) =>
                    item.post._id === post._id &&
                    item.request.teamId === team._id
            )
    );

    return (
        <article className="min-w-0 rounded-2xl border border-line bg-ink p-5">
            <h2 className="font-display text-xl font-bold [overflow-wrap:anywhere]">
                {post.teamName}
            </h2>
            <p className="mt-1 text-sm text-mute [overflow-wrap:anywhere]">
                {post.school} · {post.grade}
            </p>
            {(post.division || post.teamGender) && (
                <div className="mt-3 flex flex-wrap gap-2">
                    {post.division && (
                        <span className="rounded-full border border-line bg-court px-2.5 py-1 text-xs font-semibold">
                            {divisionLabels[post.division]}
                        </span>
                    )}
                    {post.teamGender && (
                        <span className="rounded-full border border-line bg-court px-2.5 py-1 text-xs font-semibold">
                            {teamGenderLabels[post.teamGender]}
                        </span>
                    )}
                </div>
            )}
            <div className="mt-4 grid gap-2 text-sm">
                <p className="flex items-center gap-2">
                    <CalendarDays
                        size={16}
                        className="shrink-0 text-flame-soft"
                        aria-hidden="true"
                    />
                    {formatMatchTime(post.startsAt)}
                </p>
                <p className="flex items-start gap-2">
                    <MapPin
                        size={16}
                        className="mt-0.5 shrink-0 text-flame-soft"
                        aria-hidden="true"
                    />
                    <span className="[overflow-wrap:anywhere]">
                        {post.venue || "Заал санал болгох боломжтой"}
                    </span>
                </p>
            </div>
            {own ? (
                <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-line pt-4">
                    <Link
                        className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-line bg-white/5 px-3 text-sm font-semibold text-white transition-colors hover:border-mute/50 hover:bg-white/10"
                        href="/my-team#match-activity"
                    >
                        <Inbox
                            size={17}
                            className="shrink-0 text-mute"
                            aria-hidden="true"
                        />
                        Ирсэн хүсэлтүүд
                        <ChevronRight
                            size={15}
                            className="shrink-0 text-mute"
                            aria-hidden="true"
                        />
                    </Link>
                    <div className="ms-auto">
                        <DeleteMatchButton matchId={post._id} />
                    </div>
                </div>
            ) : eligible?.length ? (
                <details className="group mt-4 border-t border-line pt-4">
                    <summary className="flex cursor-pointer list-none items-center justify-between rounded-xl border border-line px-3 py-2.5 text-sm font-semibold hover:bg-white/5 [&::-webkit-details-marker]:hidden">
                        Тоглох хүсэлт илгээх
                        <ChevronDown
                            size={16}
                            className="group-open:rotate-180"
                            aria-hidden="true"
                        />
                    </summary>
                    <div className="mt-4">
                        <MatchActionForm operation="request" matchId={post._id}>
                            <MatchTeamField teams={eligible} />
                            <MatchField
                                name="venue"
                                label={
                                    post.venue
                                        ? "Өөр заал санал болгох"
                                        : "Заал, байршил санал болгох"
                                }
                                maxLength={120}
                                required={!post.venue}
                            />
                            <DateWheelPicker mode="match" optional />
                        </MatchActionForm>
                    </div>
                </details>
            ) : activity?.teams.length ? (
                <p className="mt-4 text-sm font-semibold text-emerald-300">
                    Хүсэлт илгээсэн
                </p>
            ) : null}
        </article>
    );
}

export default async function MatchesPage({
    searchParams,
}: {
    searchParams: Promise<{ new?: string }>;
}) {
    const currentUser = getCurrentUser();
    const [user, posts, activity, query] = await Promise.all([
        currentUser,
        getMatches(),
        currentUser.then((user) =>
            user?.role === "coach" ? getMatches(true) : null
        ),
        searchParams,
    ]);
    const isCoach = user?.role === "coach";

    return (
        <>
            {isCoach && (
                <div className="mt-6">
                    {activity?.teams.length ? (
                        <details
                            id="post-match"
                            open={query.new === "1"}
                            className="group scroll-mt-24 rounded-2xl border border-line bg-ink"
                        >
                            <summary className="flex cursor-pointer list-none items-center gap-2 rounded-2xl px-5 py-4 font-semibold hover:bg-white/5 [&::-webkit-details-marker]:hidden">
                                <Plus
                                    size={19}
                                    className="text-flame-soft"
                                    aria-hidden="true"
                                />
                                Зар тавих
                                <ChevronDown
                                    size={18}
                                    className="ms-auto group-open:rotate-180"
                                    aria-hidden="true"
                                />
                            </summary>
                            <div className="border-t border-line p-5">
                                <MatchActionForm operation="post">
                                    <MatchTeamField teams={activity.teams} />
                                    <MatchSelect
                                        name="grade"
                                        label="Насны ангилал"
                                        options={{
                                            "Дунд анги": "Дунд анги",
                                            "Ахлах анги": "Ахлах анги",
                                        }}
                                    />
                                    <MatchSelect
                                        name="division"
                                        label="Дивизион"
                                        options={divisionLabels}
                                    />
                                    <MatchSelect
                                        name="teamGender"
                                        label="Багийн ангилал"
                                        options={teamGenderLabels}
                                    />
                                    <DateWheelPicker mode="match" />
                                    <MatchField
                                        name="venue"
                                        label="Заал, байршил (заавал биш)"
                                        maxLength={120}
                                    />
                                    <div className="min-w-0">
                                        <MatchField
                                            name="contactPhone"
                                            label="Холбоо барих дугаар"
                                            type="tel"
                                            maxLength={24}
                                            placeholder="9911 2233"
                                            required
                                        />
                                        <p className="mt-2 text-xs text-mute">
                                            Тохирсон багийн дасгалжуулагчид
                                            харагдана.
                                        </p>
                                    </div>
                                </MatchActionForm>
                            </div>
                        </details>
                    ) : activity ? (
                        <Link
                            href="/my-team"
                            className="text-sm font-semibold text-flame-soft hover:underline"
                        >
                            Зар тавихын тулд багаа бүртгүүлээрэй
                        </Link>
                    ) : (
                        <p role="status" className="text-sm text-mute">
                            Багийн мэдээлэл ачаалсангүй.
                        </p>
                    )}
                </div>
            )}
            {!user && (
                <Link
                    href="/login"
                    className="mt-3 inline-block text-sm font-semibold text-flame-soft hover:underline"
                >
                    Зар тавих эсвэл хүсэлт илгээхийн тулд нэвтрэх
                </Link>
            )}
            <div className="mt-8 grid gap-4 md:grid-cols-2">
                {posts?.map((post) => (
                    <OpenMatch key={post._id} post={post} activity={activity} />
                ))}
                {!posts && (
                    <p
                        role="status"
                        className="rounded-2xl border border-line bg-ink p-5 text-mute md:col-span-2"
                    >
                        Заруудыг ачаалж чадсангүй.
                    </p>
                )}
                {posts?.length === 0 && (
                    <p className="rounded-2xl border border-line bg-ink p-5 text-mute md:col-span-2">
                        Одоогоор нээлттэй зар алга.
                    </p>
                )}
            </div>
        </>
    );
}
