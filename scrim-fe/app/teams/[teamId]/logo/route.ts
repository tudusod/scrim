import { apiBase } from "@/lib/auth";

export async function GET(
    _request: Request,
    { params }: { params: Promise<{ teamId: string }> }
) {
    const { teamId } = await params;
    if (!/^[a-f\d]{24}$/i.test(teamId))
        return new Response(null, { status: 404 });

    try {
        const image = await fetch(`${apiBase}/teams/directory/${teamId}/logo`, {
            cache: "no-store",
            signal: AbortSignal.timeout(8000),
        });
        if (!image.ok)
            return new Response(null, {
                status: image.status === 404 ? 404 : 502,
            });
        const contentType = image.headers.get("Content-Type") ?? "";
        if (!["image/png", "image/jpeg", "image/webp"].includes(contentType))
            return new Response(null, { status: 502 });

        return new Response(image.body, {
            headers: {
                "Content-Type": contentType,
                "Cache-Control": "public, max-age=60",
                "X-Content-Type-Options": "nosniff",
            },
        });
    } catch {
        return new Response(null, { status: 502 });
    }
}
