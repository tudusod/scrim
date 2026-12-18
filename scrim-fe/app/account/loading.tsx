export default function Loading() {
    return (
        <div
            role="status"
            className="mt-7 rounded-3xl border border-line bg-ink p-5 sm:mt-9 sm:p-8"
        >
            <span className="sr-only">Бүртгэлийг ачаалж байна…</span>
            <div aria-hidden="true" className="motion-safe:animate-pulse">
                <div className="flex flex-wrap items-center gap-5">
                    <div className="size-24 shrink-0 rounded-full bg-white/5 sm:size-28" />
                    <div className="grid gap-2">
                        <div className="h-5 w-32 rounded bg-white/10" />
                        <div className="h-3 w-24 rounded bg-white/5" />
                    </div>
                </div>
                <div className="mt-6 grid gap-3 sm:grid-cols-2">
                    <div className="h-11 rounded-xl bg-court" />
                    <div className="h-11 rounded-xl bg-court" />
                </div>
                <div className="mt-5 h-12 rounded-xl bg-court" />
            </div>
        </div>
    );
}
