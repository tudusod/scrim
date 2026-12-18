export default function Loading() {
    return (
        <section
            role="status"
            className="mx-auto min-h-[65vh] max-w-6xl px-4 py-10 sm:px-8 sm:py-14"
        >
            <span className="sr-only">Багийн мэдээллийг ачаалж байна…</span>
            <div aria-hidden="true" className="motion-safe:animate-pulse">
                <div className="h-5 w-20 rounded bg-white/5" />
                <div className="mt-5 flex min-w-0 items-center gap-5 rounded-3xl border border-line bg-ink p-5 sm:p-8">
                    <div className="size-20 shrink-0 rounded-full bg-white/5 sm:size-24" />
                    <div className="grid min-w-0 gap-3">
                        <div className="h-6 w-32 max-w-full rounded bg-white/10 sm:w-44" />
                        <div className="h-4 w-24 rounded bg-white/5" />
                    </div>
                </div>
            </div>
        </section>
    );
}
