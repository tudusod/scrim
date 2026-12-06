"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { authApi, sessionCookie } from "@/lib/auth";

type AuthState = { error: string } | null;

async function submitCredentials(endpoint: string, form: FormData) {
  try {
    const response = await fetch(`${authApi}/${endpoint}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: form.get("email"),
        password: form.get("password"),
        ...(endpoint === "sign-up" && { role: form.get("role") ?? "player" }),
      }),
    });
    if (response.status === 409) return { error: "Энэ и-мэйл бүртгэлтэй байна." };
    if (response.status === 401) return { error: "И-мэйл эсвэл нууц үг буруу байна." };
    if (response.status === 400) return { error: "И-мэйл болон нууц үгээ шалгана уу." };
    if (response.ok) return await response.json() as { token?: string };
  } catch {
    return { error: "Сервертэй холбогдож чадсангүй." };
  }
  return { error: "Серверт алдаа гарлаа. Дахин оролдоно уу." };
}

export async function register(_state: AuthState, form: FormData): Promise<AuthState> {
  const result = await submitCredentials("sign-up", form);
  if ("error" in result) return { error: result.error };
  redirect("/login?registered=1");
}

export async function login(_state: AuthState, form: FormData): Promise<AuthState> {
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
