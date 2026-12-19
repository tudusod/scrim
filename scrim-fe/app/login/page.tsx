import { redirect } from "next/navigation";
import { AuthForm } from "@/components/AuthForm";
import { getCurrentUser } from "@/lib/auth";

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
    const [user, query] = await Promise.all([getCurrentUser(), searchParams]);
    if (user) redirect("/account");

    return <AuthForm registered={query.registered === "1"} />;
}
