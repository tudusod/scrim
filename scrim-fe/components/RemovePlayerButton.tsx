"use client";

import { useActionState, useId, useRef } from "react";
import { removePlayer } from "@/app/my-team/team-actions";

export function RemovePlayerButton({ teamId, playerId, name }: { teamId: string; playerId: string; name?: string }) {
  const [error, action, pending] = useActionState(removePlayer, null);
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  return (
    <>
      <button type="button" onClick={() => dialog.current?.showModal()} className="shrink-0 rounded-lg border border-line px-3 py-2 text-sm font-semibold text-flame-soft hover:border-flame">
        Багаас хасах
      </button>
      <dialog
        ref={dialog}
        aria-labelledby={titleId}
        className="fixed inset-0 m-auto w-[calc(100%-2rem)] max-w-sm rounded-2xl border border-line bg-ink p-6 text-white backdrop:bg-black/70"
        onCancel={(event) => { if (pending) event.preventDefault(); }}
      >
        <h4 id={titleId} className="break-words text-lg font-bold">{name ? `${name}-ийг багаас хасах уу?` : "Тоглогчийг багаас хасах уу?"}</h4>
        <form action={action} className="mt-4">
          <input type="hidden" name="teamId" value={teamId} />
          <input type="hidden" name="playerId" value={playerId} />
          {error && <p role="alert" className="mb-3 text-sm text-flame-soft">{error}</p>}
          <div className="flex justify-end gap-2">
            <button type="button" autoFocus disabled={pending} onClick={() => dialog.current?.close()} className="rounded-lg border border-line px-4 py-2 text-sm font-semibold">
              Болих
            </button>
            <button type="submit" disabled={pending} className="rounded-lg bg-flame px-4 py-2 text-sm font-bold text-court disabled:opacity-60">
              {pending ? "Хасаж байна…" : "Хасах"}
            </button>
          </div>
        </form>
      </dialog>
    </>
  );
}
