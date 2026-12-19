"use client";

import { useActionState } from "react";
import { createTeam } from "@/app/my-team/team-actions";

export function TeamForm() {
    const [state, action, pending] = useActionState(createTeam, null);
    const inputClass =
        "rounded-lg border border-line bg-court px-3 py-2.5 text-white";

    return (
        <form action={action} className="mt-4 grid gap-4">
            <label className="grid gap-2 text-sm font-semibold">
                Багийн нэр
                <input
                    name="name"
                    className={inputClass}
                    maxLength={100}
                    required
                />
            </label>
            <label className="grid gap-2 text-sm font-semibold">
                Сургууль
                <input
                    name="school"
                    className={inputClass}
                    maxLength={120}
                    required
                />
            </label>
            {state?.error && (
                <p role="alert" className="text-sm text-flame-soft">
                    {state.error}
                </p>
            )}
            {state?.success && (
                <p role="status" className="text-sm text-mute">
                    Баг бүртгэгдлээ.
                </p>
            )}
            <button
                disabled={pending}
                className="rounded-lg bg-flame px-4 py-2.5 font-bold text-court disabled:opacity-60"
            >
                {pending ? "Бүртгэж байна…" : "Баг бүртгүүлэх"}
            </button>
        </form>
    );
}
