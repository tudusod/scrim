"use client";
import { useId, useState } from "react";
import { House, Menu, UserRound, X } from "lucide-react";
import { Logo } from "./Logo";
import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
    { label: "Нүүр", href: "/" },
    { label: "Нөхөрсөг тоглолтууд", href: "/matches" },
    { label: "Багууд", href: "/teams" },
    { label: "Заал хайх", href: "/courts" },
];

export function Navbar({ signedIn }: { signedIn?: boolean }) {
    const [open, setOpen] = useState(false);
    const menuId = useId();
    const pathname = usePathname();
    const links = signedIn
        ? [...LINKS, { href: "/my-team", label: "Миний баг" }]
        : LINKS;
    const authLinks =
        signedIn === undefined
            ? []
            : signedIn
              ? [{ href: "/account", label: "Миний бүртгэл" }]
              : [
                    { href: "/login", label: "Нэвтрэх" },
                    { href: "/register", label: "Бүртгүүлэх" },
                ];
    return (
        <header className="sticky top-0 z-50 border-b border-line bg-court/95 backdrop-blur">
            <nav
                aria-label="Үндсэн цэс"
                className="mx-auto flex min-h-16 max-w-7xl flex-wrap items-center justify-between px-4 sm:px-6 lg:grid lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] lg:gap-x-4"
            >
                <Link
                    href="/"
                    aria-label="Scrimmage нүүр"
                    onNavigate={() => setOpen(false)}
                    className="shrink-0 justify-self-start rounded-lg py-2"
                >
                    <Logo className="max-w-36 object-contain object-left xl:max-w-44" />
                </Link>
                <button
                    type="button"
                    className="grid size-11 place-items-center rounded-xl border border-line bg-ink text-white lg:hidden"
                    onClick={() => setOpen((value) => !value)}
                    aria-expanded={open}
                    aria-controls={menuId}
                    aria-label={open ? "Цэс хаах" : "Цэс нээх"}
                >
                    {open ? (
                        <X size={20} aria-hidden="true" />
                    ) : (
                        <Menu size={20} aria-hidden="true" />
                    )}
                </button>

                <div
                    id={menuId}
                    className={`${open ? "grid" : "hidden"} w-full gap-3 border-t border-line py-3 lg:contents`}
                >
                    <ul className="grid gap-1 lg:flex lg:items-center lg:gap-4 xl:gap-6">
                        {links.map(({ href, label }) => {
                            const current =
                                pathname === href
                                    ? "page"
                                    : href !== "/" &&
                                        pathname.startsWith(`${href}/`)
                                      ? "location"
                                      : undefined;
                            return (
                                <li key={href}>
                                    <Link
                                        href={href}
                                        aria-current={current}
                                        data-active={Boolean(current)}
                                        onNavigate={() => setOpen(false)}
                                        className="flex min-h-11 items-center gap-2 whitespace-nowrap rounded-lg px-3 text-sm font-semibold text-mute transition-colors hover:bg-white/5 hover:text-white data-[active=true]:bg-white/5 data-[active=true]:text-white lg:relative lg:min-h-16 lg:rounded-none lg:px-0 lg:hover:bg-transparent lg:data-[active=true]:bg-transparent lg:data-[active=true]:after:absolute lg:data-[active=true]:after:inset-x-0 lg:data-[active=true]:after:bottom-0 lg:data-[active=true]:after:h-0.5 lg:data-[active=true]:after:rounded-full lg:data-[active=true]:after:bg-flame"
                                    >
                                        {href === "/" && (
                                            <House
                                                size={16}
                                                aria-hidden="true"
                                            />
                                        )}
                                        {label}
                                    </Link>
                                </li>
                            );
                        })}
                    </ul>
                    <div className="flex gap-2 lg:justify-self-end">
                        {signedIn === undefined && (
                            <div
                                aria-hidden="true"
                                className="h-11 w-32 rounded-xl border border-line bg-ink/60 motion-safe:animate-pulse"
                            />
                        )}
                        {authLinks.map(({ href, label }) => (
                            <Link
                                key={href}
                                href={href}
                                aria-current={
                                    pathname === href ? "page" : undefined
                                }
                                onNavigate={() => setOpen(false)}
                                className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-line bg-ink px-3 text-sm font-semibold text-white transition-colors hover:bg-white/10 aria-[current=page]:border-flame/35 aria-[current=page]:text-flame-soft lg:flex-none"
                            >
                                {href === "/account" && (
                                    <UserRound size={16} aria-hidden="true" />
                                )}
                                {label}
                            </Link>
                        ))}
                    </div>
                </div>
            </nav>
        </header>
    );
}
