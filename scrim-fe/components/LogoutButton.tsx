"use client";

import { useId, useRef } from "react";
import { useFormStatus } from "react-dom";
import { logout } from "@/app/auth-actions";

function LogoutActions({ onCancel }: { onCancel: () => void }) {
  const { pending } = useFormStatus();
  return (
    <div className="mt-4 flex justify-end gap-2">
      <button type="button" autoFocus onClick={onCancel} disabled={pending} className="rounded-lg border border-line px-4 py-2 font-semibold disabled:opacity-60">
        Болих
      </button>
      <button type="submit" disabled={pending} className="rounded-lg bg-flame px-4 py-2 font-bold text-court disabled:opacity-60">
        {pending ? "Гарч байна…" : "Гарах"}
      </button>
    </div>
  );
}

export function LogoutButton() {
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  return (
    <div className="mt-6">
      <button type="button" onClick={() => dialog.current?.showModal()} className="rounded-lg border border-line px-4 py-2 text-sm font-semibold hover:border-flame hover:text-flame-soft">
        Гарах
      </button>
      <dialog ref={dialog} aria-labelledby={titleId} className="fixed inset-0 m-auto w-[calc(100%-2rem)] max-w-sm rounded-2xl border border-line bg-ink p-6 text-white backdrop:bg-black/70">
        <h2 id={titleId} className="text-lg font-bold">Бүртгэлээс гарах уу?</h2>
        <form action={logout}>
          <LogoutActions onCancel={() => dialog.current?.close()} />
        </form>
      </dialog>
    </div>
  );
}
