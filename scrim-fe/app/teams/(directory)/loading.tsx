export default function Loading() {
    return (
        <div
            role="status"
            className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
        >
            <span className="sr-only">Багуудыг ачаалж байна…</span>
            <div
                aria-hidden="true"
                className="flex items-center gap-4 rounded-2xl border border-line bg-ink p-4 motion-safe:animate-pulse sm:p-5"
            >
                <div className="size-16 shrink-0 rounded-full bg-white/5" />
                <div className="grid min-w-0 flex-1 gap-2">
                    <div className="h-4 w-2/3 max-w-36 rounded bg-white/10" />
                    <div className="h-3 w-1/2 max-w-24 rounded bg-white/5" />
                </div>
            </div>
        </div>
    );
}
