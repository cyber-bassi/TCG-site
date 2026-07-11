import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { createClient, getUser, isSupabaseConfigured } from "@/lib/supabase/server";
import { ProfileForm } from "@/components/profile-form";
import { formatDate } from "@/lib/utils";

export const metadata: Metadata = { title: "Your profile" };

export default async function ProfilePage() {
  if (!isSupabaseConfigured()) {
    return (
      <div className="container max-w-2xl py-16">
        <h1 className="text-3xl font-black">Profile</h1>
        <p className="mt-4 rounded-xl border border-gold-500/40 bg-gold-500/10 p-4 text-sm">
          Connect Supabase to enable accounts — add your project keys to <code>.env.local</code> (see README).
        </p>
      </div>
    );
  }

  const user = await getUser();
  if (!user) redirect("/login?next=/profile");

  const supabase = await createClient();
  const { data: profile } = await supabase.from("profiles").select("*").eq("id", user.id).single();

  return (
    <div className="container max-w-2xl py-12">
      <div className="mb-8 flex items-center gap-5">
        <div className="flex h-20 w-20 items-center justify-center overflow-hidden rounded-full bg-navy-100 text-2xl font-black text-navy-800 dark:bg-navy-800 dark:text-navy-100">
          {profile?.avatar_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={profile.avatar_url} alt="Avatar" className="h-full w-full object-cover" />
          ) : (
            (profile?.username ?? user.email ?? "?").slice(0, 2).toUpperCase()
          )}
        </div>
        <div>
          <h1 className="text-3xl font-black tracking-tight text-navy-950 dark:text-white">
            {profile?.username ?? "Collector"}
          </h1>
          <p className="text-sm text-slate-500">
            {user.email} · Joined {profile?.created_at ? formatDate(profile.created_at) : "recently"}
          </p>
        </div>
      </div>
      <ProfileForm
        username={profile?.username ?? ""}
        bio={profile?.bio ?? ""}
        avatarUrl={profile?.avatar_url ?? ""}
      />
    </div>
  );
}
