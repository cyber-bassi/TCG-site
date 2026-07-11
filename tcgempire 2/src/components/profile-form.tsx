"use client";

import { useActionState } from "react";
import { updateProfile, type AuthState } from "@/app/actions/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export function ProfileForm({ username, bio, avatarUrl }: { username: string; bio: string; avatarUrl: string }) {
  const [state, action, pending] = useActionState<AuthState, FormData>(updateProfile, null);

  return (
    <form action={action} className="space-y-5 rounded-2xl border border-slate-200 p-6 dark:border-slate-800">
      <div className="space-y-1.5">
        <Label htmlFor="username">Username</Label>
        <Input id="username" name="username" defaultValue={username} required minLength={3} maxLength={24} />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="avatar_url">Avatar URL</Label>
        <Input id="avatar_url" name="avatar_url" type="url" defaultValue={avatarUrl} placeholder="https://…" />
        <p className="text-xs text-slate-400">Paste an image URL, or upload to Supabase Storage (avatars bucket) and paste its public URL.</p>
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="bio">Bio</Label>
        <Textarea id="bio" name="bio" defaultValue={bio} maxLength={280} placeholder="Tell the Empire what you collect…" />
      </div>
      {state?.error && <p className="text-sm font-semibold text-red-600">{state.error}</p>}
      {state?.message && <p className="text-sm font-semibold text-emerald-600">{state.message}</p>}
      <Button type="submit" disabled={pending}>{pending ? "Saving…" : "Save profile"}</Button>
    </form>
  );
}
