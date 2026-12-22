import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Suspense } from "react";
import { getCurrentUser } from "@/lib/auth";

function CourtLines() {
    return (
        <svg
            viewBox="0 0 500 470"
            aria-hidden
            className="pointer-events-none absolute -right-44 -bottom-28 h-[30rem] w-auto -rotate-12 text-flame opacity-15 md:-right-16 md:-bottom-24 md:opacity-30 lg:h-[38rem]"
        >
            <g fill="none" stroke="currentColor" strokeWidth="2.5">
                <rect
                    className="court-line"
                    x="10"
                    y="10"
                    width="480"
                    height="450"
                />
                <rect
                    className="court-line"
                    x="170"
                    y="10"
                    width="160"
                    height="190"
                />
                <path
                    className="court-line"
                    d="M170 200 A80 80 0 0 0 330 200"
                />
                <path
                    d="M170 200 A80 80 0 0 1 330 200"
                    strokeDasharray="8 10"
                />
                <path
                    className="court-line"
                    d="M50 10 V120 A200 200 0 0 0 450 120 V10"
                />
                <path
                    className="court-line"
                    d="M190 460 A60 60 0 0 1 310 460"
                />
                <circle cx="250" cy="52" r="10" />
                <path d="M220 30 H280" />
            </g>
        </svg>
    );
}

export function Hero() {
    return (
        <section className="mx-auto flex min-h-[65vh] max-w-7xl items-center px-4 py-8 sm:px-6 sm:py-12">
            <div className="relative isolate w-full overflow-hidden rounded-3xl border border-line bg-ink bg-[radial-gradient(ellipse_at_bottom_right,rgba(245,79,27,0.18),transparent_65%)] shadow-[0_24px_80px_-40px_rgba(0,0,0,0.8)]">
                <CourtLines />
                <div className="relative px-6 py-14 sm:px-10 sm:py-20 lg:px-16 lg:py-24">
                    <h1 className="max-w-[15ch] font-display text-4xl font-extrabold leading-[1.1] tracking-tight sm:text-5xl lg:text-6xl">
                        Багтаа өрсөлдөгч ол
                    </h1>
                    <p className="mt-5 max-w-md text-base leading-relaxed text-mute sm:text-lg">
                        Сургууль хоорондын нөхөрсөг сагсан бөмбөгийн тоглолтын
                        заруудыг нэг дороос үзээрэй.
                    </p>
                    <div className="mt-7 flex flex-wrap items-center gap-3">
                        <Link
                            href="/matches"
                            className="inline-flex min-h-12 items-center justify-center gap-3 rounded-xl bg-flame px-5 py-3 text-sm font-bold text-court transition-colors hover:bg-flame-soft"
                        >
                            Тоглолтууд үзэх
                            <ArrowRight size={18} aria-hidden="true" />
                        </Link>
                        <Suspense>
                            <PostMatchLink />
                        </Suspense>
                    </div>
                </div>
            </div>
        </section>
    );
}

async function PostMatchLink() {
    if ((await getCurrentUser())?.role !== "coach") return null;
    return (
        <Link
            href="/matches?new=1#post-match"
            className="inline-flex min-h-12 items-center rounded-xl border border-line bg-court px-5 py-3 text-sm font-bold transition-colors hover:bg-white/5"
        >
            Зар тавих
        </Link>
    );
}
