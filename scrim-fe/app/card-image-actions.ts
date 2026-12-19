"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { apiBase, sessionCookie } from "@/lib/auth";

type ImageState = { error: string } | { success: true } | null;

export async function saveCardImage(
    target: "avatar" | "school",
    _state: ImageState,
    form: FormData
): Promise<ImageState> {
    const token = (await cookies()).get(sessionCookie)?.value;
    if (!token) redirect("/login");

    const image = form.get("image");
    if (
        !(image instanceof File) ||
        !image.size ||
        !["image/png", "image/jpeg", "image/webp"].includes(image.type)
    ) {
        return { error: "PNG, JPG эсвэл WebP зураг сонгоно уу." };
    }
    if (image.size > 256 * 1024)
        return { error: "Зураг 256 КБ-аас ихгүй байх ёстой." };

    let endpoint = "/auth/me/avatar";
    if (target === "school") {
        const teamId = form.get("teamId");
        if (typeof teamId !== "string" || !/^[a-f\d]{24}$/i.test(teamId))
            return { error: "Баг олдсонгүй." };
        endpoint = `/teams/${teamId}/school-logo`;
    }

    const result = await fetch(`${apiBase}${endpoint}`, {
        method: "PUT",
        headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": image.type,
        },
        body: image,
        signal: AbortSignal.timeout(8000),
    }).catch(() => null);

    if (result?.status === 401) redirect("/login");
    if (result?.status === 400)
        return { error: "Зургийн файлыг шалгаад дахин сонгоно уу." };
    if (!result?.ok)
        return { error: "Зургийг хадгалж чадсангүй. Дахин оролдоно уу." };

    revalidatePath(target === "school" ? "/my-team" : "/account");
    revalidatePath("/teams", "page");
    revalidatePath("/teams/[teamId]", "page");
    revalidatePath("/teams/[teamId]/players/[playerId]", "page");
    revalidatePath("/my-team/[teamId]/players/[playerId]", "page");
    return { success: true };
}
