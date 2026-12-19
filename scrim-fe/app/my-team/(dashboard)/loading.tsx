export default function Loading() {
    return (
        <div role="status" className="mt-7 grid gap-4 sm:mt-9">
            <span className="sr-only">Багийн мэдээллийг ачаалж байна…</span>
            <div
                aria-hidden="true"
                className="flex flex-wrap items-center gap-5 rounded-3xl border border-line bg-ink p-5 motion-safe:animate-pulse sm:p-8"
            >
                <div className="size-24 rounded-full bg-white/5 sm:size-28" />
                <div className="grid gap-2">
                    <div className="h-5 w-36 rounded bg-white/10" />
                    <div className="h-3 w-24 rounded bg-white/5" />
                </div>
            </div>
            <div
                aria-hidden="true"
                className="h-40 rounded-3xl border border-line bg-ink motion-safe:animate-pulse"
            />
        </div>
    );
}
