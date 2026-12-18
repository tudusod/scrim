"use client";

import { Trash2 } from "lucide-react";
import { useActionState, useId, useRef } from "react";
import { submitMatchAction } from "@/app/matches/match-actions";

export function DeleteMatchButton({ matchId }: { matchId: string }) {
    const [state, action, pending] = useActionState(
        submitMatchAction.bind(null, "delete"),
        null
    );
    const dialog = useRef<HTMLDialogElement>(null);
    const titleId = useId();

    return (
        <>
            <button
                type="button"
                onClick={() => dialog.current?.showModal()}
                className="inline-flex min-h-11 w-fit items-center gap-2 rounded-xl border border-rose-400/25 bg-rose-400/5 px-3 text-sm font-semibold text-rose-300 transition-colors hover:border-rose-400/50 hover:bg-rose-400/10"
            >
                <Trash2 size={16} aria-hidden="true" />
                Зар устгах
            </button>
            <dialog
                ref={dialog}
                aria-labelledby={titleId}
                onCancel={(event) => {
                    if (pending) event.preventDefault();
                }}
                className="fixed inset-0 m-auto w-[calc(100%-2rem)] max-w-sm rounded-2xl border border-line bg-ink p-6 text-white backdrop:bg-black/70"
            >
                <h2 id={titleId} className="font-display text-lg font-bold">
                    Энэ зарыг устгах уу?
                </h2>
                <p className="mt-2 text-sm text-mute">
                    Зар жагсаалтаас хасагдаж, түүнд ирсэн хүсэлтүүд хаагдана.
                </p>
                <form action={action} className="mt-5 grid gap-3">
                    <input type="hidden" name="matchId" value={matchId} />
                    {state && "error" in state && (
                        <p role="alert" className="text-sm text-rose-300">
                            {state.error}
                        </p>
                    )}
                    <div className="flex flex-wrap justify-end gap-2">
                        <button
                            type="button"
                            autoFocus
                            disabled={pending}
                            onClick={() => dialog.current?.close()}
                            className="rounded-lg border border-line px-4 py-2 text-sm font-semibold disabled:opacity-60"
                        >
                            Болих
                        </button>
                        <button
                            type="submit"
                            disabled={pending}
                            className="rounded-lg bg-rose-300 px-4 py-2 text-sm font-bold text-court enabled:hover:bg-rose-200 disabled:opacity-60"
                        >
                            {pending ? "Устгаж байна…" : "Устгах"}
                        </button>
                    </div>
                </form>
            </dialog>
        </>
    );
}
