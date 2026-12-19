export default function AccountLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <section className="neutral-card-page mx-auto min-h-[65vh] w-full max-w-5xl px-4 py-10 sm:px-8 sm:py-16">
            <h1 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">
                Миний бүртгэл
            </h1>
            {children}
        </section>
    );
}
