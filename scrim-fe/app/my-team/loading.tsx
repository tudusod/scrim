export default function Loading() {
  return (
    <section className="mx-auto min-h-[65vh] w-full max-w-5xl px-4 py-10 sm:px-8 sm:py-16">
      <h1 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">Миний баг</h1>
      <div role="status" className="mt-7 grid gap-4 motion-safe:animate-pulse sm:mt-9">
        <span className="sr-only">Ачаалж байна…</span>
        <div className="h-32 rounded-3xl border border-line bg-ink" />
        <div className="h-40 rounded-3xl border border-line bg-ink" />
      </div>
    </section>
  );
}
