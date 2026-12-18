import { fetchTeamResource, validTeamId } from "@/lib/teams";

export async function GET(
    _request: Request,
    { params }: { params: Promise<{ teamId: string; playerId: string }> }
) {
    const { teamId, playerId } = await params;
    const headers = {
        "Cache-Control": "private, no-store",
        "X-Content-Type-Options": "nosniff",
    };
    if (!validTeamId(teamId) || !validTeamId(playerId))
        return new Response(null, { status: 404, headers });

    const image = await fetchTeamResource(
        `${teamId}/roster/${playerId}/photo`,
        true
    );
    if (!image.ok) return new Response(null, { status: image.status, headers });
    const contentType = image.headers.get("Content-Type") ?? "";
    if (!["image/png", "image/jpeg", "image/webp"].includes(contentType))
        return new Response(null, { status: 502, headers });

    return new Response(image.body, {
        headers: { ...headers, "Content-Type": contentType },
    });
}
