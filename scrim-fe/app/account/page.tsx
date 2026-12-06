import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { Suspense } from "react";
import { LogoutButton } from "@/components/LogoutButton";
import { TeamForm } from "@/components/TeamForm";
import { InviteForm, type TeamInvitation } from "@/components/InviteForm";
import { JoinTeamForm } from "@/components/JoinTeamForm";
import { apiBase, getCurrentUser, sessionCookie } from "@/lib/auth";

async function CoachTeams() {
  const token = (await cookies()).get(sessionCookie)?.value;
  const response = await fetch(`${apiBase}/teams`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store",
  }).catch(() => null);
  const teams: { _id: string; name: string; school: string; invitations?: TeamInvitation[] }[] =
    response?.ok ? await response.json() : [];

  return (
    <div className="mt-6 rounded-2xl border border-line bg-ink p-6 sm:p-8">
      <h2 className="font-display text-xl font-bold">Миний багууд</h2>
      {!response?.ok && <p role="status" className="mt-3 text-sm text-mute">Багуудыг ачаалж чадсангүй.</p>}
      {teams.length > 0 && (
        <ul className="mt-3 divide-y divide-line">
          {teams.map((team) => (
            <li key={team._id} className="py-3">
              <div className="font-semibold">{team.name}</div>
              <div className="text-sm text-mute">{team.school}</div>
              <InviteForm teamId={team._id} invitations={team.invitations ?? []} />
            </li>
          ))}
        </ul>
      )}
      {response?.ok && teams.length === 0 && <TeamForm />}
    </div>
  );
}

async function PlayerTeams() {
  const token = (await cookies()).get(sessionCookie)?.value;
  const response = await fetch(`${apiBase}/teams/joined`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store",
  }).catch(() => null);
  const teams: { _id: string; name: string; school: string }[] = response?.ok ? await response.json() : [];

  return (
    <div className="mt-6 rounded-2xl border border-line bg-ink p-6 sm:p-8">
      <h2 className="font-display text-xl font-bold">Миний багууд</h2>
      {!response?.ok && <p role="status" className="mt-3 text-sm text-mute">Багуудыг ачаалж чадсангүй.</p>}
      {teams.length > 0 && (
        <ul className="mt-3 divide-y divide-line">
          {teams.map((team) => (
            <li key={team._id} className="py-3">
              <div className="font-semibold">{team.name}</div>
              <div className="text-sm text-mute">{team.school}</div>
            </li>
          ))}
        </ul>
      )}
      <JoinTeamForm />
    </div>
  );
}

async function AccountContent() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  return (
    <section className="mx-auto w-full max-w-md px-4 py-16 sm:py-24">
      <div className="rounded-2xl border border-line bg-ink p-6 sm:p-8">
        <h1 className="font-display text-2xl font-bold">Миний бүртгэл</h1>
        <p className="mt-3 break-all text-mute">{user.email}</p>
        <LogoutButton />
      </div>
      {user.role === "coach" ? <CoachTeams /> : <PlayerTeams />}
    </section>
  );
}

export default function AccountPage() {
  return (
    <Suspense>
      <AccountContent />
    </Suspense>
  );
}
