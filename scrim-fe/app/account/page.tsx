import { redirect } from "next/navigation";
import { Suspense } from "react";
import { LogoutButton } from "@/components/LogoutButton";
import { ProfileForm } from "@/components/ProfileForm";
import { getCurrentUser } from "@/lib/auth";

async function AccountContent() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  return (
    <section className="mx-auto min-h-[65vh] w-full max-w-screen-2xl px-4 py-8 sm:px-8 sm:py-12">
      <h1 className="font-display text-3xl font-bold sm:text-4xl">Миний бүртгэл</h1>
      <div className="mt-6 rounded-2xl border border-line bg-ink p-5 sm:p-8">
        <dl className="grid gap-5 sm:grid-cols-2">
          <div className="min-w-0">
            <dt className="text-sm text-mute">И-мэйл</dt>
            <dd className="mt-1 break-all font-semibold">{user.email}</dd>
          </div>
          <div>
            <dt className="text-sm text-mute">Бүртгэлийн төрөл</dt>
            <dd className="mt-1 font-semibold">{user.role === "coach" ? "Дасгалжуулагч" : "Тоглогч"}</dd>
          </div>
        </dl>
        <ProfileForm familyName={user.familyName} givenName={user.givenName ?? user.fullName} birthMonth={user.birthMonth} />
        <LogoutButton />
      </div>
    </section>
  );
}

export default function AccountPage() {
  return <Suspense><AccountContent /></Suspense>;
}
