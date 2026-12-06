import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { UsersRound } from "lucide-react";
import { InviteForm, type TeamInvitation } from "@/components/InviteForm";
import { JoinTeamForm } from "@/components/JoinTeamForm";
import { RemovePlayerButton } from "@/components/RemovePlayerButton";
import { TeamForm } from "@/components/TeamForm";
import { apiBase, getCurrentUser, sessionCookie } from "@/lib/auth";

type Player = { id: string; name?: string };
type Team = { _id: string; name: string; school: string; coachName?: string; players?: Player[]; invitations?: TeamInvitation[] };

function TeamRoster({ team, isCoach }: { team: Team; isCoach: boolean }) {
  const players = team.players ?? [];

  return (
    <article className="min-w-0 overflow-hidden rounded-2xl border border-line bg-ink">
      <header className="border-b border-line px-5 py-5 sm:px-7">
        <h2 className="break-words font-display text-xl font-bold sm:text-2xl">{team.name}</h2>
        <p className="mt-1 break-words text-sm text-mute">{team.school}</p>
        {team.coachName && <p className="mt-2 break-words text-sm text-mute">Дасгалжуулагч — <span className="font-semibold text-white">{team.coachName}</span></p>}
      </header>
      <div className={isCoach ? "grid divide-y divide-line xl:grid-cols-[minmax(0,1fr)_minmax(20rem,26rem)] xl:divide-x xl:divide-y-0" : ""}>
        <section className="min-w-0 p-5 sm:p-7">
          <h3 className="flex items-center gap-2 font-display text-lg font-bold">
            <UsersRound size={20} className="text-flame-soft" aria-hidden="true" />
            Тоглогчид
            <span className="text-sm text-mute">({players.length})</span>
          </h3>
          {players.length ? (
            <ul className="mt-4 divide-y divide-line rounded-lg border border-line bg-court">
              {players.map((player) => (
                <li key={player.id} className="flex flex-wrap items-center justify-between gap-2 px-4 py-3">
                  <span className="min-w-0 break-words font-semibold">{player.name || "Нэр оруулаагүй"}</span>
                  {isCoach && <RemovePlayerButton teamId={team._id} playerId={player.id} name={player.name} />}
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-3 text-sm text-mute">Одоогоор тоглогч элсээгүй байна.</p>
          )}
        </section>
        {isCoach && (
          <section className="min-w-0 p-5 sm:p-7">
            <h3 className="font-display text-lg font-bold">Багийн урилга</h3>
            <InviteForm teamId={team._id} invitations={(team.invitations ?? []).filter((invite) => invite.status !== "used")} />
          </section>
        )}
      </div>
    </article>
  );
}

async function MyTeamContent() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const isCoach = user.role === "coach";
  const token = (await cookies()).get(sessionCookie)?.value;
  const response = await fetch(`${apiBase}/teams${isCoach ? "" : "/joined"}`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store",
  }).catch(() => null);
  const teams: Team[] = response?.ok ? await response.json() : [];
  const canShowJoinForm = response?.ok && !isCoach && teams.length === 0;

  return (
    <section className="mx-auto min-h-[75vh] w-full max-w-screen-2xl px-4 py-8 sm:px-8 sm:py-12">
      <h1 className="font-display text-3xl font-bold sm:text-4xl">Миний баг</h1>
      <div className={`mt-6 grid items-start gap-6 ${canShowJoinForm ? "lg:grid-cols-[minmax(0,1fr)_22rem]" : ""}`}>
        <div className="grid min-w-0 gap-6">
          {!response?.ok && <p role="status" className="rounded-xl border border-line bg-ink p-5 text-mute">Багуудыг ачаалж чадсангүй.</p>}
          {teams.map((team) => <TeamRoster key={team._id} team={team} isCoach={isCoach} />)}
          {response?.ok && teams.length === 0 && (
            <section className="rounded-2xl border border-line bg-ink p-5 sm:p-7">
              {isCoach ? (
                <>
                  <h2 className="font-display text-xl font-bold">Баг бүртгүүлэх</h2>
                  <div className="max-w-md"><TeamForm /></div>
                </>
              ) : (
                <p className="text-mute">Одоогоор багт элсээгүй байна.</p>
              )}
            </section>
          )}
        </div>
        {canShowJoinForm && (
          <aside className="rounded-2xl border border-line bg-ink p-5 sm:p-7">
            <h2 className="font-display text-xl font-bold">Багт элсэх</h2>
            <JoinTeamForm />
          </aside>
        )}
      </div>
    </section>
  );
}

export default function MyTeamPage() {
  return <Suspense><MyTeamContent /></Suspense>;
}
