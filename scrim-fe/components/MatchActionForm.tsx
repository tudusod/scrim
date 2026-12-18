"use client";

import { startTransition, useActionState, type ReactNode } from "react";
import { submitMatchAction } from "@/app/matches/match-actions";

const fieldClass =
    "min-h-11 min-w-0 w-full rounded-xl border border-line bg-court px-3 py-2.5 text-sm text-white [color-scheme:dark]";

export function MatchActionForm({
    operation,
    matchId,
    requestId,
    children,
}: {
    operation: "post" | "request" | "accept";
    matchId?: string;
    requestId?: string;
    children?: ReactNode;
}) {
    const [state, action, pending] = useActionState(
        submitMatchAction.bind(null, operation),
        null
    );
    const label =
        operation === "post"
            ? "Зар нийтлэх"
            : operation === "request"
              ? "Хүсэлт илгээх"
              : "Зөвшөөрөх";

    return (
        <form
            className="grid gap-3"
            onSubmit={(event) => {
                event.preventDefault();
                if (pending) return;
                const data = new FormData(event.currentTarget);
                startTransition(() => action(data));
            }}
        >
            {matchId && <input type="hidden" name="matchId" value={matchId} />}
            {requestId && (
                <input type="hidden" name="requestId" value={requestId} />
            )}
            {children && (
                <fieldset
                    disabled={pending}
                    className="grid min-w-0 items-start gap-3 sm:grid-cols-2"
                >
                    {children}
                </fieldset>
            )}
            {state && "error" in state && (
                <p role="alert" className="text-sm text-rose-300">
                    {state.error}
                </p>
            )}
            {state && "success" in state && (
                <p role="status" className="text-sm text-emerald-300">
                    {operation === "post"
                        ? "Зар нийтлэгдлээ."
                        : operation === "request"
                          ? "Хүсэлт илгээгдлээ."
                          : "Тоглолт тохирлоо."}
                </p>
            )}
            <button
                type="submit"
                disabled={pending}
                className="w-fit rounded-xl bg-flame px-4 py-2.5 text-sm font-bold text-court hover:bg-flame-soft disabled:opacity-60"
            >
                {pending ? "Хүлээнэ үү…" : label}
            </button>
        </form>
    );
}

export function MatchTeamField({
    teams,
}: {
    teams: { _id: string; name: string }[];
}) {
    return (
        <label className="grid gap-1.5 text-sm font-semibold">
            Баг
            <select name="teamId" className={fieldClass} required>
                {teams.map((team) => (
                    <option key={team._id} value={team._id}>
                        {team.name}
                    </option>
                ))}
            </select>
        </label>
    );
}

export function MatchField({
    name,
    label,
    type = "text",
    maxLength,
    required = false,
    placeholder,
}: {
    name: string;
    label: string;
    type?: "text" | "date" | "tel";
    maxLength?: number;
    required?: boolean;
    placeholder?: string;
}) {
    return (
        <label className="grid gap-1.5 text-sm font-semibold">
            {label}
            <input
                className={fieldClass}
                name={name}
                type={type}
                maxLength={maxLength}
                required={required}
                placeholder={placeholder}
            />
        </label>
    );
}

export function MatchSelect({
    name,
    label,
    options,
}: {
    name: string;
    label: string;
    options: Record<string, string>;
}) {
    return (
        <label className="grid gap-1.5 text-sm font-semibold">
            {label}
            <select name={name} className={fieldClass} defaultValue="" required>
                <option value="" disabled>
                    Сонгох
                </option>
                {Object.entries(options).map(([value, text]) => (
                    <option key={value} value={value}>
                        {text}
                    </option>
                ))}
            </select>
        </label>
    );
}
