import { cookies } from "next/headers";
import { cache } from "react";

export const sessionCookie = "scrim_session";
// Keep both names supported: local development uses NEXT_PUBLIC_API_URL,
// while a server deployment can provide the private AUTH_API_URL value.
const backendUrl =
    process.env.AUTH_API_URL ||
    process.env.NEXT_PUBLIC_API_URL ||
    "http://localhost:5000";
export const apiBase = `${backendUrl.replace(/\/$/, "")}/api`;
export const authApi = `${apiBase}/auth`;

type CurrentUser = {
    id: string;
    email: string;
    role: "player" | "coach";
    fullName?: string;
    familyName?: string;
    givenName?: string;
    birthMonth?: string;
    avatarImage?: string;
    jerseyNumber?: string;
    position?: string;
    heightCm?: number;
};

export const getCurrentUser = cache(
    async (withAvatar = false): Promise<CurrentUser | null> => {
        const token = (await cookies()).get(sessionCookie)?.value;
        if (!token) return null;

        try {
            const response = await fetch(
                `${authApi}/me${withAvatar ? "?avatar=1" : ""}`,
                {
                    headers: { Authorization: `Bearer ${token}` },
                    cache: "no-store",
                    signal: AbortSignal.timeout(8000),
                }
            );
            if (!response.ok) return null;
            return await response.json();
        } catch {
            return null;
        }
    }
);
