import { cookies } from "next/headers";
import { apiBase, sessionCookie } from "./auth";

export type MatchPost = {
    _id: string;
    teamId: string;
    teamName: string;
    school: string;
    grade: string;
    division?: "D1" | "D2" | "both";
    teamGender?: "boys" | "girls" | "mixed";
    startsAt: string;
    venue: string;
    status: "open" | "matched" | "deleted";
};

export type MatchRequest = {
    _id: string;
    teamId: string;
    teamName: string;
    startsAt: string;
    venue: string;
    status: "pending" | "accepted" | "closed";
};

export type MatchActivity = {
    teams: { _id: string; name: string }[];
    posts: (MatchPost & { requests: MatchRequest[] })[];
    sent: { post: MatchPost; request: MatchRequest; contactPhone?: string }[];
};

export function getMatches(): Promise<MatchPost[] | null>;
export function getMatches(mine: true): Promise<MatchActivity | null>;
export async function getMatches(
    mine = false
): Promise<MatchPost[] | MatchActivity | null> {
    const token = mine
        ? (await cookies()).get(sessionCookie)?.value
        : undefined;
    if (mine && !token) return null;

    try {
        const response = await fetch(
            `${apiBase}/matches${mine ? "/mine" : ""}`,
            {
                headers: token
                    ? { Authorization: `Bearer ${token}` }
                    : undefined,
                cache: "no-store",
                signal: AbortSignal.timeout(8000),
            }
        );
        return response.ok ? await response.json() : null;
    } catch {
        return null;
    }
}

const matchTime = Intl.DateTimeFormat("mn-MN", {
    timeZone: "Asia/Ulaanbaatar",
    dateStyle: "medium",
    timeStyle: "short",
    hourCycle: "h23",
});

export const divisionLabels = { D1: "D1", D2: "D2", both: "D1 / D2" };
export const teamGenderLabels = {
    boys: "Эрэгтэй баг",
    girls: "Эмэгтэй баг",
    mixed: "Холимог баг",
};

export function formatMatchTime(value: string) {
    return matchTime.format(new Date(value));
}
