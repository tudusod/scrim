"use client";

import { useId, useRef } from "react";
import { useFormStatus } from "react-dom";
import { LogOut } from "lucide-react";
import { logout } from "@/app/auth-actions";

function LogoutActions({ onCancel }: { onCancel: () => void }) {
    const { pending } = useFormStatus();
    return (
        <div className="mt-4 flex justify-end gap-2">
            <button
                type="button"
                autoFocus
                onClick={onCancel}
                disabled={pending}
                className="rounded-lg border border-line px-4 py-2 font-semibold disabled:opacity-60"
            >
                Болих
            </button>
            <button
                type="submit"
                disabled={pending}
                className="rounded-lg bg-flame px-4 py-2 font-bold text-court disabled:opacity-60"
            >
                {pending ? "Гарч байна…" : "Гарах"}
            </button>
        </div>
    );
}

export function LogoutButton() {
    const dialog = useRef<HTMLDialogElement>(null);
    const titleId = useId();

    return (
        <>
            <button
                type="button"
                onClick={() => dialog.current?.showModal()}
                className="inline-flex min-h-11 items-center gap-2 rounded-xl px-3 text-sm font-semibold text-mute transition-colors hover:bg-white/5 hover:text-white"
            >
                <LogOut size={17} aria-hidden="true" />
                Гарах
            </button>
            <dialog
                ref={dialog}
                aria-labelledby={titleId}
                className="fixed inset-0 m-auto w-[calc(100%-2rem)] max-w-sm rounded-2xl border border-line bg-ink p-6 text-white backdrop:bg-black/70"
            >
                <h2 id={titleId} className="text-lg font-bold">
                    Бүртгэлээс гарах уу?
                </h2>
                <form action={logout}>
                    <LogoutActions onCancel={() => dialog.current?.close()} />
                </form>
            </dialog>
        </>
    );
}
