export default function Loading() {
  return (
    <section className="mx-auto min-h-[65vh] w-full max-w-5xl px-4 py-10 sm:px-8 sm:py-16">
      <h1 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">Миний бүртгэл</h1>
      <div role="status" className="mt-7 min-h-96 rounded-3xl border border-line bg-ink p-5 sm:mt-9 sm:p-8">
        <span className="sr-only">Ачаалж байна…</span>
        <div aria-hidden="true" className="size-24 rounded-full bg-court motion-safe:animate-pulse sm:size-28" />
      </div>
    </section>
  );
}
