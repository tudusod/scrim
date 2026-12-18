import { redirect } from "next/navigation";
import { LogoutButton } from "@/components/LogoutButton";
import { CardAvatar } from "@/components/CardAvatar";
import { ProfileForm } from "@/components/ProfileForm";
import { getCurrentUser } from "@/lib/auth";

export default async function AccountPage() {
    const user = await getCurrentUser(true);
    if (!user) redirect("/login");

    const givenName = user.givenName ?? user.fullName;
    const displayName = [user.familyName, givenName].filter(Boolean).join(" ");

    return (
        <div className="mt-7 rounded-3xl border border-line bg-ink sm:mt-9">
            <div className="p-5 sm:p-8">
                <CardAvatar image={user.avatarImage}>
                    {displayName && (
                        <h2 className="font-display text-xl font-bold [overflow-wrap:anywhere] sm:text-2xl">
                            {displayName}
                        </h2>
                    )}
                    <p className="text-sm text-mute [overflow-wrap:anywhere]">
                        {user.email}
                    </p>
                    <p className="mt-1 text-sm font-medium text-flame-soft">
                        {user.role === "coach" ? "Дасгалжуулагч" : "Тоглогч"}
                    </p>
                </CardAvatar>
                <ProfileForm
                    familyName={user.familyName}
                    givenName={givenName}
                    birthMonth={user.birthMonth}
                    player={
                        user.role === "player"
                            ? {
                                  jerseyNumber: user.jerseyNumber,
                                  position: user.position,
                                  heightCm: user.heightCm,
                              }
                            : undefined
                    }
                />
            </div>
            <div className="flex justify-end rounded-b-3xl border-t border-line bg-court/30 px-5 py-3 sm:px-8">
                <LogoutButton />
            </div>
        </div>
    );
}
