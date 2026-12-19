"use client";

import { useActionState, useId, useRef } from "react";
import { UserRoundMinus } from "lucide-react";
import { removePlayer } from "@/app/my-team/team-actions";

export function RemovePlayerButton({
    teamId,
    playerId,
    name,
    fromMyTeam = false,
}: {
    teamId: string;
    playerId: string;
    name?: string;
    fromMyTeam?: boolean;
}) {
    const [error, action, pending] = useActionState(removePlayer, null);
    const dialog = useRef<HTMLDialogElement>(null);
    const titleId = useId();

    return (
        <>
            <button
                type="button"
                onClick={() => dialog.current?.showModal()}
                className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-rose-400/25 bg-rose-400/5 px-4 text-sm font-semibold text-rose-300 transition-colors hover:border-rose-400/50 hover:bg-rose-400/10"
            >
                <UserRoundMinus size={17} aria-hidden="true" />
                Багаас хасах
            </button>
            <dialog
                ref={dialog}
                aria-labelledby={titleId}
                className="fixed inset-0 m-auto w-[calc(100%-2rem)] max-w-sm rounded-2xl border border-line bg-ink p-6 text-white backdrop:bg-black/70"
                onCancel={(event) => {
                    if (pending) event.preventDefault();
                }}
            >
                <div className="mb-3 grid size-10 place-items-center rounded-xl border border-rose-400/25 bg-rose-400/10 text-rose-300">
                    <UserRoundMinus size={19} aria-hidden="true" />
                </div>
                <h2
                    id={titleId}
                    className="font-display text-lg font-bold [overflow-wrap:anywhere]"
                >
                    {name
                        ? `${name}-ийг багаас хасах уу?`
                        : "Тоглогчийг багаас хасах уу?"}
                </h2>
                <form action={action} className="mt-5">
                    <input type="hidden" name="teamId" value={teamId} />
                    <input type="hidden" name="playerId" value={playerId} />
                    {fromMyTeam && (
                        <input type="hidden" name="fromMyTeam" value="1" />
                    )}
                    {error && (
                        <p role="alert" className="mb-3 text-sm text-rose-300">
                            {error}
                        </p>
                    )}
                    <div className="flex flex-wrap justify-end gap-2">
                        <button
                            type="button"
                            autoFocus
                            disabled={pending}
                            onClick={() => dialog.current?.close()}
                            className="min-h-11 rounded-xl border border-line px-4 py-2 text-sm font-semibold enabled:hover:bg-white/5 disabled:opacity-60"
                        >
                            Болих
                        </button>
                        <button
                            type="submit"
                            disabled={pending}
                            className="min-h-11 rounded-xl bg-rose-300 px-4 py-2 text-sm font-bold text-court enabled:hover:bg-rose-200 disabled:opacity-60"
                        >
                            {pending ? "Хасаж байна…" : "Хасах"}
                        </button>
                    </div>
                </form>
            </dialog>
        </>
    );
}
