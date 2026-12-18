export default function MatchesLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <section className="mx-auto min-h-[65vh] max-w-6xl px-4 py-10 sm:px-8 sm:py-16">
            <h1 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">
                Нөхөрсөг тоглолтууд
            </h1>
            {children}
        </section>
    );
}
