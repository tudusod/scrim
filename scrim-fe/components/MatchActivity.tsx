import Link from "next/link";
import { DeleteMatchButton } from "@/components/DeleteMatchButton";
import { MatchActionForm } from "@/components/MatchActionForm";
import { formatMatchTime, getMatches, type MatchRequest } from "@/lib/matches";

const statusLabels = {
    pending: "Хүлээгдэж байна",
    accepted: "Тохирсон",
    closed: "Хаагдсан",
};

function RequestDetails({ request }: { request: MatchRequest }) {
    return (
        <>
            <p className="text-sm text-mute">
                {formatMatchTime(request.startsAt)} · {request.venue}
            </p>
            <p
                className={`mt-1 text-sm font-semibold ${request.status === "accepted" ? "text-emerald-300" : "text-mute"}`}
            >
                {statusLabels[request.status]}
            </p>
        </>
    );
}

export async function MatchActivity() {
    const activity = await getMatches(true);

    return (
        <section
            id="match-activity"
            className="mt-9 scroll-mt-24"
            aria-labelledby="match-activity-heading"
        >
            <div className="flex flex-wrap items-center justify-between gap-3">
                <h2
                    id="match-activity-heading"
                    className="font-display text-2xl font-bold"
                >
                    Тоглолтын хүсэлтүүд
                </h2>
                <Link
                    href="/matches"
                    className="text-sm font-semibold text-flame-soft hover:underline"
                >
                    Тоглолтын зарууд
                </Link>
            </div>
            {!activity ? (
                <p role="status" className="mt-4 text-sm text-mute">
                    Хүсэлтүүдийг ачаалж чадсангүй.
                </p>
            ) : (
                <div className="mt-4 grid items-start gap-4 md:grid-cols-2">
                    <section className="min-w-0 rounded-2xl border border-line bg-ink p-5 [overflow-wrap:anywhere]">
                        <h3 className="font-display text-lg font-bold">
                            Ирсэн хүсэлтүүд
                        </h3>
                        {activity.posts.length === 0 && (
                            <p className="mt-3 text-sm text-mute">
                                Танай баг зар тавиагүй байна.
                            </p>
                        )}
                        <div className="mt-3 grid gap-3">
                            {activity.posts.map((post) => (
                                <article
                                    key={post._id}
                                    className="grid gap-3 rounded-xl border border-line p-3"
                                >
                                    <div className="flex flex-wrap items-start justify-between gap-2">
                                        <div>
                                            <h4 className="font-semibold">
                                                {post.teamName} · {post.grade}
                                            </h4>
                                            <p className="mt-1 text-sm text-mute">
                                                {post.status === "matched"
                                                    ? "Тоглолт тохирсон"
                                                    : formatMatchTime(
                                                          post.startsAt
                                                      )}
                                            </p>
                                        </div>
                                        {post.status === "open" && (
                                            <DeleteMatchButton
                                                matchId={post._id}
                                            />
                                        )}
                                    </div>
                                    {post.requests.length === 0 && (
                                        <p className="text-sm text-mute">
                                            Хүсэлт ирээгүй байна.
                                        </p>
                                    )}
                                    {post.requests.map((request) => (
                                        <div
                                            key={request._id}
                                            className="grid gap-2 border-t border-line pt-3"
                                        >
                                            <p className="text-sm font-semibold">
                                                {request.teamName}
                                            </p>
                                            <RequestDetails request={request} />
                                            {request.status === "pending" && (
                                                <MatchActionForm
                                                    operation="accept"
                                                    matchId={post._id}
                                                    requestId={request._id}
                                                />
                                            )}
                                        </div>
                                    ))}
                                </article>
                            ))}
                        </div>
                    </section>
                    <section className="min-w-0 rounded-2xl border border-line bg-ink p-5 [overflow-wrap:anywhere]">
                        <h3 className="font-display text-lg font-bold">
                            Явуулсан хүсэлтүүд
                        </h3>
                        {activity.sent.length === 0 && (
                            <p className="mt-3 text-sm text-mute">
                                Хүсэлт илгээгээгүй байна.
                            </p>
                        )}
                        <div className="mt-3 grid gap-3">
                            {activity.sent.map(
                                ({ post, request, contactPhone }) => (
                                    <article
                                        key={request._id}
                                        className="rounded-xl border border-line p-3"
                                    >
                                        <h4 className="mb-1 font-semibold">
                                            {request.teamName} → {post.teamName}
                                        </h4>
                                        <RequestDetails request={request} />
                                        {post.status === "deleted" && (
                                            <p className="mt-1 text-sm text-mute">
                                                Зар устсан.
                                            </p>
                                        )}
                                        {contactPhone && (
                                            <a
                                                className="mt-2 inline-block text-sm font-semibold text-flame-soft hover:underline"
                                                href={`tel:${contactPhone}`}
                                            >
                                                Холбоо барих · {contactPhone}
                                            </a>
                                        )}
                                    </article>
                                )
                            )}
                        </div>
                    </section>
                </div>
            )}
        </section>
    );
}
