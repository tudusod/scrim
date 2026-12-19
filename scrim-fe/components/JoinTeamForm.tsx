"use client";

import { useActionState } from "react";
import { joinTeam } from "@/app/my-team/team-actions";

export function JoinTeamForm() {
    const [state, action, pending] = useActionState(joinTeam, null);

    return (
        <form action={action} className="mt-4 grid gap-3">
            <label className="grid gap-2 text-sm font-semibold">
                Урилгын код
                <input
                    name="code"
                    autoComplete="off"
                    autoCapitalize="none"
                    spellCheck={false}
                    required
                    className="w-full rounded-lg border border-line bg-court px-3 py-2.5 text-white"
                />
            </label>
            {state && "error" in state && (
                <p role="alert" className="text-sm text-flame-soft">
                    {state.error}
                </p>
            )}
            {state && "success" in state && (
                <p role="status" className="text-sm text-mute">
                    Багт амжилттай элслээ.
                </p>
            )}
            <button
                type="submit"
                disabled={pending}
                className="w-fit rounded-lg bg-flame px-4 py-2 font-bold text-court disabled:opacity-60"
            >
                {pending ? "Түр хүлээнэ үү…" : "Багт элсэх"}
            </button>
        </form>
    );
}
