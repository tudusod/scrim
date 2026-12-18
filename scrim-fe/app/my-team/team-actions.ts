"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { apiBase, sessionCookie } from "@/lib/auth";

export async function createTeam(
    _state: { error?: string; success?: boolean } | null,
    form: FormData
) {
    const token = (await cookies()).get(sessionCookie)?.value;
    if (!token) redirect("/login");

    let response;
    try {
        response = await fetch(`${apiBase}/teams`, {
            method: "POST",
            headers: {
                Authorization: `Bearer ${token}`,
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                name: form.get("name"),
                school: form.get("school"),
            }),
        });
    } catch {
        return { error: "Сервертэй холбогдож чадсангүй." };
    }

    if (response.status === 401) redirect("/login");
    if (response.status === 403)
        return { error: "Дасгалжуулагч баг бүртгүүлэх боломжтой." };
    if (response.status === 400)
        return { error: "Багийн нэр болон сургуулиа шалгана уу." };
    if (!response.ok)
        return { error: "Баг бүртгэж чадсангүй. Дахин оролдоно уу." };

    revalidatePath("/my-team");
    return { success: true };
}

type InviteResult =
    | { error: string }
    | { id: string; token: string; emailStatus: string };

type JoinTeamState = { error: string } | { success: true } | null;

export async function joinTeam(
    _state: JoinTeamState,
    form: FormData
): Promise<JoinTeamState> {
    const token = (await cookies()).get(sessionCookie)?.value;
    if (!token) redirect("/login");

    const code = form.get("code");
    if (typeof code !== "string" || !/^[a-f\d]{64}$/i.test(code.trim())) {
        return { error: "Урилгын кодоо шалгана уу." };
    }

    const response = await fetch(`${apiBase}/teams/join`, {
        method: "POST",
        headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
        },
        body: JSON.stringify({ code }),
    }).catch(() => null);

    if (response?.status === 401) redirect("/login");
    if (response?.status === 403)
        return { error: "Тоглогчийн бүртгэлээр багт элсэх боломжтой." };
    if (response?.status === 404) {
        return {
            error: "Энэ код таны и-мэйлд тохирохгүй, хүчингүй, эсвэл хугацаа нь дууссан байна.",
        };
    }
    if (!response?.ok)
        return { error: "Багт элсэж чадсангүй. Дахин оролдоно уу." };

    revalidatePath("/my-team");
    return { success: true };
}

export async function removePlayer(
    _state: string | null,
    form: FormData
): Promise<string | null> {
    const token = (await cookies()).get(sessionCookie)?.value;
    if (!token) redirect("/login");

    const teamId = form.get("teamId");
    const playerId = form.get("playerId");
    const objectId = /^[a-f\d]{24}$/i;
    if (
        typeof teamId !== "string" ||
        typeof playerId !== "string" ||
        !objectId.test(teamId) ||
        !objectId.test(playerId)
    )
        return "Тоглогч олдсонгүй.";

    const response = await fetch(
        `${apiBase}/teams/${teamId}/players/${playerId}`,
        {
            method: "DELETE",
            headers: { Authorization: `Bearer ${token}` },
        }
    ).catch(() => null);
    if (response?.status === 401) redirect("/login");
    if (response?.status === 403 || response?.status === 404)
        return "Энэ багаас тоглогч хасах боломжгүй байна.";
    if (!response?.ok) return "Тоглогчийг хасаж чадсангүй. Дахин оролдоно уу.";

    revalidatePath("/my-team");
    revalidatePath(`/teams/${teamId}`);
    revalidatePath(`/teams/${teamId}/players/${playerId}`);
    revalidatePath(`/my-team/${teamId}/players/${playerId}`);
    redirect(
        form.get("fromMyTeam") === "1"
            ? `/my-team#roster-${teamId}`
            : `/teams/${teamId}`
    );
}

export async function deleteInvitation(
    _state: string | null,
    form: FormData
): Promise<string | null> {
    const token = (await cookies()).get(sessionCookie)?.value;
    if (!token) redirect("/login");

    const teamId = form.get("teamId");
    const inviteId = form.get("inviteId");
    const objectId = /^[a-f\d]{24}$/i;
    if (
        typeof teamId !== "string" ||
        typeof inviteId !== "string" ||
        !objectId.test(teamId) ||
        !objectId.test(inviteId)
    )
        return "Урилга олдсонгүй.";

    const response = await fetch(
        `${apiBase}/teams/${teamId}/invitations/${inviteId}`,
        {
            method: "DELETE",
            headers: { Authorization: `Bearer ${token}` },
        }
    ).catch(() => null);
    if (response?.status === 401) redirect("/login");
    if (response?.status === 404)
        return "Урилга олдсонгүй эсвэл ашиглагдсан байна.";
    if (!response?.ok) return "Урилга устгаж чадсангүй. Дахин оролдоно уу.";

    revalidatePath("/my-team");
    return null;
}

export async function inviteMember(form: FormData): Promise<InviteResult> {
    const token = (await cookies()).get(sessionCookie)?.value;
    if (!token) redirect("/login");

    const teamId = form.get("teamId");
    if (typeof teamId !== "string" || !/^[a-f\d]{24}$/i.test(teamId)) {
        return { error: "Баг олдсонгүй." };
    }

    try {
        const response = await fetch(`${apiBase}/teams/${teamId}/invitations`, {
            method: "POST",
            headers: {
                Authorization: `Bearer ${token}`,
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                name: form.get("name"),
                email: form.get("email"),
            }),
        });
        if (response.status === 400)
            return { error: "Нэр, и-мэйл хаягаа шалгана уу." };
        if (response.status === 401) return { error: "Дахин нэвтэрнэ үү." };
        if (response.status === 403) {
            return { error: "Энэ багт гишүүн урих эрхгүй байна." };
        }
        if (response.status === 404) {
            const result = await response.json().catch(() => null);
            return {
                error:
                    result?.error === "Team not found"
                        ? "Баг олдсонгүй. Хуудсаа шинэчлээд дахин оролдоно уу."
                        : "Урилгын API олдсонгүй. Backend хаяг болон deployment-ээ шалгана уу.",
            };
        }
        if (response.ok) {
            const result = await response.json();
            if (
                typeof result.id === "string" &&
                typeof result.token === "string"
            ) {
                revalidatePath("/my-team");
                return {
                    id: result.id,
                    token: result.token,
                    emailStatus: result.emailStatus,
                };
            }
        }
    } catch {
        return { error: "Сервертэй холбогдож чадсангүй." };
    }
    return { error: "Урилга үүсгэж чадсангүй. Дахин оролдоно уу." };
}
