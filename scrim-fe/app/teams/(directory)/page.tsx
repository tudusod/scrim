import Image from "next/image";
import Link from "next/link";
import {
    ArrowLeft,
    ArrowRight,
    ChevronRight,
    School,
    Shield,
} from "lucide-react";
import { fetchTeamResource, type DirectoryTeam } from "@/lib/teams";

type Directory = {
    teams: DirectoryTeam[];
    hasNext: boolean;
};

async function getDirectory(page: number): Promise<Directory | null> {
    try {
        const response = await fetchTeamResource(`directory?page=${page}`);
        return response.ok ? await response.json() : null;
    } catch {
        return null;
    }
}

const pagerLink =
    "inline-flex min-h-11 items-center gap-2 rounded-xl border border-line px-3 text-sm font-semibold transition-colors hover:bg-white/5";

export default async function TeamsPage({
    searchParams,
}: {
    searchParams: Promise<{ page?: string }>;
}) {
    const requestedPage = Number((await searchParams).page ?? 1);
    const page =
        Number.isSafeInteger(requestedPage) && requestedPage >= 1
            ? requestedPage
            : 1;
    const directory = await getDirectory(page);

    return (
        <>
            {!directory ? (
                <p
                    role="status"
                    className="mt-7 rounded-2xl border border-line bg-ink p-5 text-mute"
                >
                    Багуудыг ачаалж чадсангүй.
                </p>
            ) : directory.teams.length ? (
                <ul className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {directory.teams.map((team) => (
                        <li key={team._id} className="min-w-0">
                            <Link
                                href={`/teams/${team._id}`}
                                className="group flex h-full min-w-0 items-center gap-4 rounded-2xl border border-line bg-ink p-4 transition-colors hover:border-white/35 sm:p-5"
                            >
                                <div className="relative isolate grid size-16 shrink-0 place-items-center overflow-hidden rounded-full border border-line bg-court text-mute">
                                    <Shield size={25} aria-hidden="true" />
                                    {team.hasLogo && (
                                        <Image
                                            alt=""
                                            src={`/teams/${team._id}/logo`}
                                            fill
                                            sizes="64px"
                                            unoptimized
                                            className="bg-court object-cover"
                                        />
                                    )}
                                </div>
                                <div className="min-w-0 [overflow-wrap:anywhere]">
                                    <h2 className="font-display text-base font-bold sm:text-lg">
                                        {team.name}
                                    </h2>
                                    <p className="mt-1 flex items-start gap-1.5 text-sm text-mute">
                                        <School
                                            size={15}
                                            className="mt-0.5 shrink-0"
                                            aria-hidden="true"
                                        />
                                        {team.school}
                                    </p>
                                </div>
                                <ChevronRight
                                    size={17}
                                    className="ms-auto shrink-0 text-mute group-hover:text-white"
                                    aria-hidden="true"
                                />
                            </Link>
                        </li>
                    ))}
                </ul>
            ) : (
                <p className="mt-7 rounded-2xl border border-line bg-ink p-5 text-mute">
                    {page === 1
                        ? "Одоогоор бүртгэлтэй баг алга."
                        : "Энэ хуудсанд баг алга."}
                </p>
            )}
            {directory && (page > 1 || directory.hasNext) && (
                <nav
                    aria-label="Багийн жагсаалтын хуудас"
                    className="mt-6 flex flex-wrap items-center justify-between gap-3"
                >
                    {page > 1 && (
                        <Link
                            href={
                                page === 2 || !directory.teams.length
                                    ? "/teams"
                                    : `/teams?page=${page - 1}`
                            }
                            className={pagerLink}
                        >
                            <ArrowLeft size={16} aria-hidden="true" />
                            {directory.teams.length ? "Өмнөх" : "Эхний хуудас"}
                        </Link>
                    )}
                    {directory.hasNext && (
                        <Link
                            href={`/teams?page=${page + 1}`}
                            className={`${pagerLink} ms-auto`}
                        >
                            Дараах
                            <ArrowRight size={16} aria-hidden="true" />
                        </Link>
                    )}
                </nav>
            )}
        </>
    );
}
