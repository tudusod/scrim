"use client";

import Link from "next/link";
import { Eye, EyeOff } from "lucide-react";
import { useActionState, useId, useState } from "react";
import { login, register } from "@/app/auth-actions";
import { ProfileFields } from "./ProfileFields";

export function AuthForm({ signup = false, registered = false }) {
    const [state, action, pending] = useActionState(
        signup ? register : login,
        null
    );
    const [passwordVisible, setPasswordVisible] = useState(false);
    const passwordId = useId();
    const title = signup ? "Бүртгүүлэх" : "Нэвтрэх";
    const inputClass =
        "rounded-lg border border-line bg-court px-3 py-2.5 text-white";

    return (
        <section className="mx-auto w-full max-w-md px-4 py-16 sm:py-24">
            <div className="rounded-2xl border border-line bg-ink p-6 sm:p-8">
                <h1 className="font-display text-2xl font-bold">{title}</h1>
                {registered && (
                    <p role="status" className="mt-4 text-sm text-mute">
                        Бүртгэл амжилттай. Одоо нэвтэрнэ үү.
                    </p>
                )}
                <form action={action} className="mt-6 grid gap-4">
                    {signup && <ProfileFields />}
                    <label className="grid gap-2 text-sm font-semibold">
                        И-мэйл
                        <input
                            className={inputClass}
                            type="email"
                            name="email"
                            autoComplete="username"
                            maxLength={254}
                            required
                        />
                    </label>
                    <div className="grid gap-2 text-sm font-semibold">
                        <label htmlFor={passwordId}>Нууц үг</label>
                        <div className="relative">
                            <input
                                id={passwordId}
                                className={`${inputClass} w-full pr-12`}
                                type={passwordVisible ? "text" : "password"}
                                name="password"
                                autoComplete={
                                    signup ? "new-password" : "current-password"
                                }
                                minLength={signup ? 8 : undefined}
                                maxLength={128}
                                aria-describedby={
                                    signup ? "password-hint" : undefined
                                }
                                required
                            />
                            <button
                                type="button"
                                aria-label={
                                    passwordVisible
                                        ? "Нууц үг нуух"
                                        : "Нууц үг харуулах"
                                }
                                aria-controls={passwordId}
                                onClick={() =>
                                    setPasswordVisible((visible) => !visible)
                                }
                                className="absolute inset-y-0 right-0 flex w-11 items-center justify-center rounded-r-lg text-mute hover:text-white focus-visible:outline-2 focus-visible:outline-flame"
                            >
                                {passwordVisible ? (
                                    <EyeOff size={18} aria-hidden="true" />
                                ) : (
                                    <Eye size={18} aria-hidden="true" />
                                )}
                            </button>
                        </div>
                        {signup && (
                            <span
                                id="password-hint"
                                className="font-normal text-mute"
                            >
                                Дор хаяж 8 тэмдэгт
                            </span>
                        )}
                    </div>
                    {signup && (
                        <label className="grid gap-2 text-sm font-semibold">
                            Бүртгэлийн төрөл
                            <select name="role" className={inputClass}>
                                <option value="player">Тоглогч</option>
                                <option value="coach">Дасгалжуулагч</option>
                            </select>
                        </label>
                    )}
                    {state?.error && (
                        <p role="alert" className="text-sm text-flame-soft">
                            {state.error}
                        </p>
                    )}
                    <button
                        disabled={pending}
                        className="rounded-lg bg-flame px-4 py-2.5 font-bold text-court hover:bg-flame-soft disabled:opacity-60"
                    >
                        {pending ? "Түр хүлээнэ үү…" : title}
                    </button>
                </form>
                <p className="mt-5 text-sm text-mute">
                    {signup ? "Бүртгэлтэй юу?" : "Шинэ хэрэглэгч үү?"}{" "}
                    <Link
                        className="font-semibold text-flame-soft hover:underline"
                        href={signup ? "/login" : "/register"}
                    >
                        {signup ? "Нэвтрэх" : "Бүртгүүлэх"}
                    </Link>
                </p>
            </div>
        </section>
    );
}
