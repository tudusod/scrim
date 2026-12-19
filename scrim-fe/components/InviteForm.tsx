"use client";

import { useActionState, useId, useRef, useState } from "react";
import { ChevronDown, UserPlus } from "lucide-react";
import { deleteInvitation, inviteMember } from "@/app/my-team/team-actions";

export type TeamInvitation = {
    _id: string;
    name?: string;
    email: string;
    status: "used" | "expired" | "pending";
};

const statusLabels = {
    used: "Ашигласан",
    expired: "Хугацаа дууссан",
    pending: "Хүлээгдэж байна",
};

function DeleteInvitationForm({
    teamId,
    inviteId,
}: {
    teamId: string;
    inviteId: string;
}) {
    const [error, action, pending] = useActionState(deleteInvitation, null);
    const dialog = useRef<HTMLDialogElement>(null);
    const titleId = useId();

    return (
        <div className="mt-2">
            <button
                type="button"
                onClick={() => dialog.current?.showModal()}
                className="rounded-lg border border-line px-3 py-1.5 font-semibold text-flame-soft hover:border-flame"
            >
                Урилга устгах
            </button>
            <dialog
                ref={dialog}
                aria-labelledby={titleId}
                className="fixed inset-0 m-auto w-[calc(100%-2rem)] max-w-sm rounded-2xl border border-line bg-ink p-6 text-white backdrop:bg-black/70"
                onCancel={(event) => {
                    if (pending) event.preventDefault();
                }}
            >
                <h4 id={titleId} className="text-lg font-bold">
                    Энэ урилгыг устгах уу?
                </h4>
                <form action={action} className="mt-4">
                    <input type="hidden" name="teamId" value={teamId} />
                    <input type="hidden" name="inviteId" value={inviteId} />
                    {error && (
                        <p role="alert" className="mb-3 text-flame-soft">
                            {error}
                        </p>
                    )}
                    <div className="flex justify-end gap-2">
                        <button
                            type="button"
                            autoFocus
                            disabled={pending}
                            onClick={() => dialog.current?.close()}
                            className="rounded-lg border border-line px-4 py-2 font-semibold disabled:opacity-60"
                        >
                            Болих
                        </button>
                        <button
                            type="submit"
                            disabled={pending}
                            className="rounded-lg bg-flame px-4 py-2 font-bold text-court disabled:opacity-60"
                        >
                            {pending ? "Устгаж байна…" : "Устгах"}
                        </button>
                    </div>
                </form>
            </dialog>
        </div>
    );
}

export function InviteForm({
    teamId,
    invitations,
}: {
    teamId: string;
    invitations: TeamInvitation[];
}) {
    const [codes, setCodes] = useState<
        Record<string, { token: string; emailStatus: string }>
    >({});
    const [error, action, pending] = useActionState(
        async (_error: string | null, form: FormData) => {
            const result = await inviteMember(form);
            if ("error" in result) return result.error;
            setCodes((previous) => ({ ...previous, [result.id]: result }));
            return null;
        },
        null
    );
    const inputClass =
        "w-full rounded-lg border border-line bg-court px-3 py-2.5 text-white";

    return (
        <>
            <details className="group mt-5">
                <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2 rounded-xl bg-flame px-4 py-2.5 text-sm font-bold text-court transition-colors hover:bg-flame-soft [&::-webkit-details-marker]:hidden">
                    <UserPlus size={17} aria-hidden="true" />
                    Гишүүн урих
                    <ChevronDown
                        size={16}
                        className="ms-auto transition-transform group-open:rotate-180"
                        aria-hidden="true"
                    />
                </summary>
                <form action={action} className="mt-3 grid gap-3">
                    <input type="hidden" name="teamId" value={teamId} />
                    <label className="grid gap-2 text-sm font-semibold">
                        Тоглогчийн нэр
                        <input
                            name="name"
                            className={inputClass}
                            maxLength={100}
                            required
                        />
                    </label>
                    <label className="grid gap-2 text-sm font-semibold">
                        Тоглогчийн и-мэйл
                        <input
                            type="email"
                            name="email"
                            className={inputClass}
                            maxLength={254}
                            required
                        />
                    </label>
                    {error && (
                        <p role="alert" className="text-sm text-flame-soft">
                            {error}
                        </p>
                    )}
                    <button
                        disabled={pending}
                        className="min-h-11 w-fit rounded-xl border border-flame/40 px-4 py-2 text-sm font-bold text-flame-soft transition-colors enabled:hover:bg-flame/10 disabled:opacity-60"
                    >
                        {pending ? "Үүсгэж байна…" : "Урилга үүсгэх"}
                    </button>
                </form>
            </details>
            {invitations.length > 0 && (
                <section className="mt-4">
                    <h3 className="text-sm font-semibold">Урилгууд</h3>
                    <ul className="mt-2 grid gap-3">
                        {invitations.map((invite) => (
                            <li
                                key={invite._id}
                                className="rounded-lg border border-line p-3 text-sm"
                            >
                                <div className="break-words font-semibold">
                                    {invite.name || "Нэр оруулаагүй"}
                                </div>
                                <div className="break-all text-mute">
                                    {invite.email}
                                </div>
                                <div className="mt-1 text-mute">
                                    {statusLabels[invite.status]}
                                </div>
                                {invite.status === "pending" &&
                                    codes[invite._id] && (
                                        <label className="mt-2 grid gap-2 font-semibold">
                                            Урилгын код
                                            <input
                                                className={inputClass}
                                                value={codes[invite._id].token}
                                                readOnly
                                                onFocus={(event) =>
                                                    event.target.select()
                                                }
                                            />
                                            <span
                                                role="status"
                                                className="font-normal text-mute"
                                            >
                                                {codes[invite._id]
                                                    .emailStatus === "accepted"
                                                    ? "И-мэйл илгээх хүсэлтийг хүлээн авлаа."
                                                    : codes[invite._id]
                                                            .emailStatus ===
                                                        "unconfigured"
                                                      ? "И-мэйл илгээх тохиргоо байхгүй байна. Кодыг хуулж болно."
                                                      : "И-мэйл илгээгдсэн эсэхийг баталгаажуулж чадсангүй. Кодыг хуулж болно."}
                                            </span>
                                        </label>
                                    )}
                                {invite.status !== "used" && (
                                    <DeleteInvitationForm
                                        teamId={teamId}
                                        inviteId={invite._id}
                                    />
                                )}
                            </li>
                        ))}
                    </ul>
                </section>
            )}
        </>
    );
}
