import { cookies } from "next/headers";
import { apiBase, sessionCookie } from "./auth";
import type { PlayerDetails } from "./player";

export type DirectoryTeam = {
    _id: string;
    name: string;
    school: string;
    hasLogo: boolean;
};
export type RosterPlayer = PlayerDetails & {
    _id: string;
    name?: string;
    hasPhoto: boolean;
};

export const validTeamId = (id: string) => /^[a-f\d]{24}$/i.test(id);

export async function fetchTeamResource(path: string, authenticated = false) {
    const token = authenticated
        ? (await cookies()).get(sessionCookie)?.value
        : undefined;
    if (authenticated && !token) return new Response(null, { status: 401 });

    return fetch(`${apiBase}/teams/${path}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
        cache: "no-store",
        signal: AbortSignal.timeout(8000),
    }).catch(() => new Response(null, { status: 502 }));
}
