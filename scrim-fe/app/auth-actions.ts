"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { authApi, sessionCookie } from "@/lib/auth";

type AuthState = { error: string } | null;
const profileError = "Овог, нэр, төрсөн он сараа шалгана уу.";

function profileFields(form: FormData) {
    const year = form.get("birthYear");
    const month = form.get("birthMonthNumber");
    return {
        familyName: form.get("familyName"),
        givenName: form.get("givenName"),
        birthMonth:
            typeof year === "string" && typeof month === "string"
                ? `${year}-${month}`
                : null,
    };
}

async function submitCredentials(endpoint: string, form: FormData) {
    try {
        const response = await fetch(`${authApi}/${endpoint}`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                email: form.get("email"),
                password: form.get("password"),
                ...(endpoint === "sign-up" && {
                    role: form.get("role") ?? "player",
                    ...profileFields(form),
                }),
            }),
        });
        if (response.status === 409)
            return { error: "Энэ и-мэйл бүртгэлтэй байна." };
        if (response.status === 401)
            return { error: "И-мэйл эсвэл нууц үг буруу байна." };
        if (response.status === 400) {
            const result = await response.json().catch(() => null);
            return {
                error:
                    result?.error === "Invalid profile"
                        ? profileError
                        : "И-мэйл болон нууц үгээ шалгана уу.",
            };
        }
        if (response.ok) return (await response.json()) as { token?: string };
    } catch {
        return { error: "Сервертэй холбогдож чадсангүй." };
    }
    return { error: "Серверт алдаа гарлаа. Дахин оролдоно уу." };
}

export async function register(
    _state: AuthState,
    form: FormData
): Promise<AuthState> {
    const result = await submitCredentials("sign-up", form);
    if ("error" in result) return { error: result.error };
    redirect("/login?registered=1");
}

export async function login(
    _state: AuthState,
    form: FormData
): Promise<AuthState> {
    const result = await submitCredentials("login", form);
    if ("error" in result) return { error: result.error };
    if (!result.token) return { error: "Нэвтэрч чадсангүй." };

    (await cookies()).set(sessionCookie, result.token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
        maxAge: 60 * 60,
    });
    redirect("/account");
}

export async function logout() {
    (await cookies()).delete(sessionCookie);
    redirect("/login");
}

type ProfileState = { error: string } | { success: true } | null;

export async function updateProfile(
    _state: ProfileState,
    form: FormData
): Promise<ProfileState> {
    const token = (await cookies()).get(sessionCookie)?.value;
    if (!token) redirect("/login");

    const response = await fetch(`${authApi}/me`, {
        method: "PATCH",
        headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
        },
        body: JSON.stringify({
            ...profileFields(form),
            ...Object.fromEntries(
                ["jerseyNumber", "position", "heightCm"]
                    .filter((field) => form.has(field))
                    .map((field) => [field, form.get(field)])
            ),
        }),
    }).catch(() => null);

    if (response?.status === 401) redirect("/login");
    if (response?.status === 400) {
        const body = await response.json().catch(() => null);
        return {
            error:
                body?.error === "Invalid player details"
                    ? "Өмсгөлийн дугаар, байрлал, өндрөө шалгана уу."
                    : profileError,
        };
    }
    if (!response?.ok)
        return { error: "Мэдээллийг хадгалж чадсангүй. Дахин оролдоно уу." };

    revalidatePath("/account");
    revalidatePath("/my-team");
    revalidatePath("/teams/[teamId]", "page");
    revalidatePath("/teams/[teamId]/players/[playerId]", "page");
    revalidatePath("/my-team/[teamId]/players/[playerId]", "page");
    return { success: true };
}
