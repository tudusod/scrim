import { cookies } from "next/headers";

export const sessionCookie = "scrim_session";
export const apiBase = `${process.env.AUTH_API_URL || "http://localhost:5000"}/api`;
export const authApi = `${apiBase}/auth`;

type CurrentUser = {
  id: string;
  email: string;
  role: "player" | "coach";
  fullName?: string;
  familyName?: string;
  givenName?: string;
  birthMonth?: string;
};

export async function getCurrentUser(): Promise<CurrentUser | null> {
  const token = (await cookies()).get(sessionCookie)?.value;
  if (!token) return null;

  try {
    const response = await fetch(`${authApi}/me`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    });
    if (!response.ok) return null;
    return await response.json();
  } catch {
    return null;
  }
}
