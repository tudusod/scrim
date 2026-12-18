export type District = { id: string; name: string; activeTeams: number };
export type MatchStatus = "split" | "hosting";
export type Match = {
    id: string;
    team: string;
    school: string;
    grade: string;
    district: string;
    venue: string;
    whenLabel: string;
    status: MatchStatus;
};

export const GRADES: string[] = [];
export const DATE_OPTIONS = ["Бүх огноо"];

// Use empty results until the match and district APIs are available.
export async function getDistricts(): Promise<District[]> {
    return [];
}

export async function getMatches(_filters: {
    district?: string;
    grade?: string;
    date?: string;
}): Promise<Match[]> {
    return [];
}
