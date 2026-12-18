"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { apiBase, sessionCookie } from "@/lib/auth";

const idPattern = /^[a-f\d]{24}$/i;
type State = { error: string } | { success: true } | null;

export async function submitMatchAction(
    operation: "post" | "request" | "accept" | "delete",
    _state: State,
    form: FormData
): Promise<State> {
    const token = (await cookies()).get(sessionCookie)?.value;
    if (!token) redirect("/login");

    const matchId = form.get("matchId");
    const requestId = form.get("requestId");
    let path = "/matches";
    if (operation !== "post") {
        if (typeof matchId !== "string" || !idPattern.test(matchId))
            return { error: "Зар олдсонгүй." };
        path += `/${matchId}`;
        if (operation !== "delete") path += "/requests";
    }
    if (operation === "accept") {
        if (typeof requestId !== "string" || !idPattern.test(requestId))
            return { error: "Хүсэлт олдсонгүй." };
        path += `/${requestId}/accept`;
    }

    const date = form.get("matchDate");
    const hour = form.get("matchHour");
    const minute = form.get("matchMinute");
    if ((date || hour || minute) && !(date && hour && minute))
        return { error: "Өдөр, цаг, минутаа бүрэн сонгоорой." };

    const response = await fetch(`${apiBase}${path}`, {
        method: operation === "delete" ? "DELETE" : "POST",
        headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
        },
        body:
            operation === "delete"
                ? undefined
                : JSON.stringify({
                      teamId: form.get("teamId"),
                      grade: form.get("grade"),
                      startsAt:
                          date && hour && minute
                              ? `${date}T${hour}:${minute}`
                              : null,
                      venue: form.get("venue"),
                      division: form.get("division"),
                      teamGender: form.get("teamGender"),
                      contactPhone: form.get("contactPhone"),
                  }),
        signal: AbortSignal.timeout(8000),
    }).catch(() => null);

    if (response?.status === 401) redirect("/login");
    if (response?.status === 403)
        return { error: "Энэ үйлдлийг хийх эрхгүй байна." };
    if (response?.status === 404)
        return { error: "Зар эсвэл хүсэлт олдсонгүй." };
    if (response?.status === 400)
        return {
            error: "Ирээдүйн өдөр, цаг сонгож, оруулсан мэдээлэл болон дугаараа шалгаарай.",
        };
    if (response?.status === 409) {
        revalidatePath("/matches");
        revalidatePath("/my-team");
        return {
            error:
                operation === "post"
                    ? "Энэ баг тухайн цагт нээлттэй зар тавьсан байна."
                    : operation === "request"
                      ? "Зар хаагдсан, хүсэлт аль хэдийн илгээгдсэн эсвэл зар хүсэлт авах хязгаарт хүрсэн байна."
                      : operation === "delete"
                        ? "Тоглолт аль хэдийн тохирсон тул зарыг устгах боломжгүй."
                        : "Хүсэлт аль хэдийн шийдэгдсэн эсвэл хугацаа нь өнгөрсөн байна.",
        };
    }
    if (!response?.ok)
        return { error: "Үйлдлийг гүйцэтгэж чадсангүй. Дахин оролдоорой." };

    revalidatePath("/matches");
    revalidatePath("/my-team");
    return { success: true };
}
