export default function Loading() {
    return (
        <div role="status" className="mt-8 grid gap-4 md:grid-cols-2">
            <span className="sr-only">Заруудыг ачаалж байна…</span>
            {[0, 1].map((card) => (
                <div
                    key={card}
                    aria-hidden="true"
                    className="grid gap-3 rounded-2xl border border-line bg-ink p-5 motion-safe:animate-pulse"
                >
                    <div className="h-5 w-2/5 rounded bg-white/10" />
                    <div className="h-3 w-1/3 rounded bg-white/5" />
                    <div className="mt-2 h-4 w-1/2 rounded bg-white/5" />
                    <div className="h-4 w-2/5 rounded bg-white/5" />
                </div>
            ))}
        </div>
    );
}
