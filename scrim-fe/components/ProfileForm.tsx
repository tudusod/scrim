"use client";

import { startTransition, useActionState, useState } from "react";
import { updateProfile } from "@/app/auth-actions";
import { positions, type PlayerDetails } from "@/lib/player";
import { ProfileFields, type ProfileValues } from "./ProfileFields";

function formValues(form: FormData) {
    return JSON.stringify(
        [
            "familyName",
            "givenName",
            "birthYear",
            "birthMonthNumber",
            "jerseyNumber",
            "position",
            "heightCm",
        ].map((field) => String(form.get(field) ?? "").trim())
    );
}

export function ProfileForm({
    player,
    ...profile
}: ProfileValues & { player?: PlayerDetails }) {
    const [year = "", month = ""] = profile.birthMonth?.split("-") ?? [];
    const initialValues = JSON.stringify([
        profile.familyName?.trim() ?? "",
        profile.givenName?.trim() ?? "",
        year,
        month,
        player?.jerseyNumber ?? "",
        player?.position ?? "",
        String(player?.heightCm ?? ""),
    ]);
    const [saved, setSaved] = useState<{
        initial: string;
        values: string;
    } | null>(null);
    const [draft, setDraft] = useState<{
        initial: string;
        values: string;
    } | null>(null);
    const savedValues =
        saved?.initial === initialValues ? saved.values : initialValues;
    const dirty =
        draft?.initial === initialValues && draft.values !== savedValues;
    const [state, action, pending] = useActionState(
        async (
            _state: Awaited<ReturnType<typeof updateProfile>>,
            form: FormData
        ) => {
            const result = await updateProfile(null, form);
            if (result && "success" in result) {
                setSaved({ initial: initialValues, values: formValues(form) });
                setDraft(null);
            }
            return result;
        },
        null
    );
    const saveDisabled = pending || !dirty;

    return (
        <form
            className="mt-6 grid gap-5"
            onInput={(event) =>
                setDraft({
                    initial: initialValues,
                    values: formValues(new FormData(event.currentTarget)),
                })
            }
            onSubmit={(event) => {
                event.preventDefault();
                if (saveDisabled) return;
                const fields = new FormData(event.currentTarget);
                if (formValues(fields) === savedValues) return;
                startTransition(() => action(fields));
            }}
        >
            <fieldset disabled={pending} className="grid min-w-0 gap-5">
                <ProfileFields key={JSON.stringify(profile)} {...profile} />
                {player && (
                    <PlayerFields
                        key={JSON.stringify(player)}
                        player={player}
                    />
                )}
            </fieldset>
            <div className="flex flex-wrap items-center justify-end gap-x-4 gap-y-3 border-t border-line pt-5">
                {state && "error" in state && (
                    <p role="alert" className="me-auto text-sm text-flame-soft">
                        {state.error}
                    </p>
                )}
                {!dirty && state && "success" in state && (
                    <p
                        role="status"
                        className="me-auto text-sm text-emerald-300"
                    >
                        Мэдээллийг хадгаллаа.
                    </p>
                )}
                <button
                    type="submit"
                    disabled={saveDisabled}
                    className={`min-h-11 w-full rounded-xl border px-5 py-2.5 text-sm font-bold transition-colors sm:w-auto ${saveDisabled ? "cursor-not-allowed border-line bg-court text-mute" : "border-transparent bg-flame text-court hover:bg-flame-soft"}`}
                >
                    {pending
                        ? "Хадгалж байна…"
                        : dirty
                          ? "Хадгалах"
                          : "Өөрчлөлт алга"}
                </button>
            </div>
        </form>
    );
}

function PlayerFields({ player }: { player: PlayerDetails }) {
    const fieldClass =
        "min-h-11 min-w-0 w-full rounded-xl border border-line bg-court px-3 py-2 text-sm text-white";

    return (
        <fieldset className="min-w-0 rounded-xl border border-line px-3 pb-3">
            <legend className="px-1 text-sm font-semibold">
                Тоглогчийн мэдээлэл
            </legend>
            <div className="grid gap-3 sm:grid-cols-3">
                <label className="grid gap-1.5 text-sm text-mute">
                    Өмсгөлийн дугаар
                    <input
                        name="jerseyNumber"
                        inputMode="numeric"
                        pattern="[0-9]{1,2}"
                        maxLength={2}
                        defaultValue={player.jerseyNumber}
                        className={fieldClass}
                    />
                </label>
                <label className="grid gap-1.5 text-sm text-mute">
                    Байрлал
                    <select
                        name="position"
                        defaultValue={player.position ?? ""}
                        className={fieldClass}
                    >
                        <option value="">Сонгох</option>
                        {positions.map((position) => (
                            <option key={position} value={position}>
                                {position}
                            </option>
                        ))}
                    </select>
                </label>
                <label className="grid gap-1.5 text-sm text-mute">
                    Өндөр (см)
                    <input
                        name="heightCm"
                        inputMode="numeric"
                        pattern="1[0-9]{2}|2[0-4][0-9]|250"
                        title="100–250 см"
                        maxLength={3}
                        defaultValue={player.heightCm}
                        className={fieldClass}
                    />
                </label>
            </div>
        </fieldset>
    );
}
