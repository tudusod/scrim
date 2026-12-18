export function AuthLoading({ signup = false }: { signup?: boolean }) {
    return (
        <section className="mx-auto w-full max-w-md px-4 py-16 sm:py-24">
            <div className="rounded-2xl border border-line bg-ink p-6 sm:p-8">
                <h1 className="font-display text-2xl font-bold">
                    {signup ? "Бүртгүүлэх" : "Нэвтрэх"}
                </h1>
                <div role="status" className="mt-6 grid gap-4">
                    <span className="sr-only">Маягтыг ачаалж байна…</span>
                    {Array.from({ length: signup ? 5 : 2 }, (_, index) => (
                        <div
                            key={index}
                            aria-hidden="true"
                            className="grid gap-2 motion-safe:animate-pulse"
                        >
                            <div className="h-4 w-20 rounded bg-white/5" />
                            <div className="h-11 rounded-lg bg-court" />
                        </div>
                    ))}
                    <div
                        aria-hidden="true"
                        className="h-11 rounded-lg bg-white/5 motion-safe:animate-pulse"
                    />
                </div>
            </div>
        </section>
    );
}
