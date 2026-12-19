"use client";

import Image from "next/image";
import { Camera, LoaderCircle, Shield, UserRound } from "lucide-react";
import { type ReactNode, useActionState, useRef, useState } from "react";
import { saveCardImage } from "@/app/card-image-actions";

export function CardAvatar({
    image,
    teamId,
    editable = true,
    children,
}: {
    image?: string;
    teamId?: string;
    editable?: boolean;
    children: ReactNode;
}) {
    const input = useRef<HTMLInputElement>(null);
    const [fileError, setFileError] = useState("");
    const [state, action, pending] = useActionState(
        saveCardImage.bind(null, teamId ? "school" : "avatar"),
        null
    );
    const error = fileError || (state && "error" in state ? state.error : "");
    const imageLabel = teamId ? "Сургуулийн лого" : "Профайлын зураг";

    return (
        <div className="grid gap-4 sm:grid-cols-[auto_minmax(0,1fr)] sm:items-center sm:gap-6">
            <form
                action={action}
                className="relative size-24 sm:size-28"
                aria-busy={pending}
            >
                <div className="relative grid size-full place-items-center overflow-hidden rounded-full border border-line bg-court text-mute">
                    {image ? (
                        <Image
                            src={image}
                            alt={imageLabel}
                            fill
                            unoptimized
                            className="object-cover object-center"
                        />
                    ) : teamId ? (
                        <Shield size={38} aria-hidden="true" />
                    ) : (
                        <UserRound size={38} aria-hidden="true" />
                    )}
                </div>
                {editable && (
                    <>
                        {teamId && (
                            <input type="hidden" name="teamId" value={teamId} />
                        )}
                        <input
                            ref={input}
                            className="hidden"
                            type="file"
                            name="image"
                            accept="image/png,image/jpeg,image/webp"
                            onChange={(event) => {
                                const field = event.currentTarget;
                                const file = field.files?.[0];
                                if (!file) return;
                                if (file.size > 256 * 1024) {
                                    field.value = "";
                                    setFileError(
                                        "Зураг 256 КБ-аас ихгүй байх ёстой."
                                    );
                                    return;
                                }
                                setFileError("");
                                field.form?.requestSubmit();
                            }}
                        />
                        <button
                            type="button"
                            aria-label={
                                pending
                                    ? "Зураг хадгалж байна"
                                    : `${imageLabel} солих`
                            }
                            title={`${imageLabel} солих`}
                            disabled={pending}
                            onClick={() => input.current?.click()}
                            className="absolute -bottom-1 -right-1 grid size-11 place-items-center rounded-full border-4 border-ink bg-flame text-court transition-colors enabled:hover:bg-white disabled:opacity-75"
                        >
                            {pending ? (
                                <LoaderCircle
                                    size={17}
                                    className="motion-safe:animate-spin"
                                    aria-hidden="true"
                                />
                            ) : (
                                <Camera size={18} aria-hidden="true" />
                            )}
                        </button>
                    </>
                )}
            </form>
            <div className="min-w-0">
                {children}
                {error && (
                    <p role="alert" className="mt-2 text-sm text-rose-300">
                        {error}
                    </p>
                )}
                {!error && state && "success" in state && (
                    <p role="status" className="mt-2 text-sm text-emerald-300">
                        Зургийг хадгаллаа.
                    </p>
                )}
            </div>
        </div>
    );
}
