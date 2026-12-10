export function PageLoading({ title }: { title: string }) {
  return (
    <section className="mx-auto min-h-[65vh] w-full max-w-screen-2xl px-4 py-8 sm:px-8 sm:py-12">
      <h1 className="font-display text-3xl font-bold sm:text-4xl">{title}</h1>
      <p role="status" className="mt-6 rounded-2xl border border-line bg-ink p-5 text-mute">
        Ачаалж байна…
      </p>
    </section>
  );
}
