"use client";

import { useActionState } from "react";
import { updateProfile } from "@/app/auth-actions";
import { ProfileFields, type ProfileValues } from "./ProfileFields";

export function ProfileForm(profile: ProfileValues) {
  const [state, action, pending] = useActionState(updateProfile, null);

  return (
    <form action={action} className="mt-6 grid max-w-lg gap-4 border-t border-line pt-6">
      <ProfileFields key={JSON.stringify(profile)} {...profile} />
      {state && "error" in state && <p role="alert" className="text-sm text-flame-soft">{state.error}</p>}
      {state && "success" in state && <p role="status" className="text-sm text-mute">Мэдээллийг хадгаллаа.</p>}
      <button type="submit" disabled={pending} className="w-fit rounded-lg bg-flame px-4 py-2 font-bold text-court disabled:opacity-60">
        {pending ? "Хадгалж байна…" : "Хадгалах"}
      </button>
    </form>
  );
}
