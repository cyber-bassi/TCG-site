"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";

const NOT_CONFIGURED =
  "Supabase is not configured yet. Add your project keys to .env.local (see README).";

export type AuthState = { error?: string; message?: string } | null;

export async function signIn(_prev: AuthState, formData: FormData): Promise<AuthState> {
  if (!isSupabaseConfigured()) return { error: NOT_CONFIGURED };
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({
    email: String(formData.get("email")),
    password: String(formData.get("password")),
  });
  if (error) return { error: error.message };
  revalidatePath("/", "layout");
  redirect(String(formData.get("next") || "/portfolio"));
}

export async function signUp(_prev: AuthState, formData: FormData): Promise<AuthState> {
  if (!isSupabaseConfigured()) return { error: NOT_CONFIGURED };
  const supabase = await createClient();
  const email = String(formData.get("email"));
  const username = String(formData.get("username"));
  const { error } = await supabase.auth.signUp({
    email,
    password: String(formData.get("password")),
    options: {
      data: { username },
      emailRedirectTo: `${process.env.NEXT_PUBLIC_SITE_URL}/auth/callback`,
    },
  });
  if (error) return { error: error.message };
  return {
    message: `Confirmation email sent to ${email}. Click the link inside to activate your account.`,
  };
}

export async function resendConfirmation(_prev: AuthState, formData: FormData): Promise<AuthState> {
  if (!isSupabaseConfigured()) return { error: NOT_CONFIGURED };
  const supabase = await createClient();
  const { error } = await supabase.auth.resend({
    type: "signup",
    email: String(formData.get("email")),
  });
  if (error) return { error: error.message };
  return { message: "Confirmation email resent." };
}

export async function forgotPassword(_prev: AuthState, formData: FormData): Promise<AuthState> {
  if (!isSupabaseConfigured()) return { error: NOT_CONFIGURED };
  const supabase = await createClient();
  const { error } = await supabase.auth.resetPasswordForEmail(String(formData.get("email")), {
    redirectTo: `${process.env.NEXT_PUBLIC_SITE_URL}/auth/callback?next=/reset-password`,
  });
  if (error) return { error: error.message };
  return { message: "Password reset email sent. Check your inbox." };
}

export async function resetPassword(_prev: AuthState, formData: FormData): Promise<AuthState> {
  if (!isSupabaseConfigured()) return { error: NOT_CONFIGURED };
  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser({
    password: String(formData.get("password")),
  });
  if (error) return { error: error.message };
  redirect("/login?reset=1");
}

export async function signOut() {
  if (!isSupabaseConfigured()) redirect("/");
  const supabase = await createClient();
  await supabase.auth.signOut();
  revalidatePath("/", "layout");
  redirect("/");
}

export async function updateProfile(_prev: AuthState, formData: FormData): Promise<AuthState> {
  if (!isSupabaseConfigured()) return { error: NOT_CONFIGURED };
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Not signed in." };
  const { error } = await supabase
    .from("profiles")
    .update({
      username: String(formData.get("username")),
      bio: String(formData.get("bio") ?? ""),
      avatar_url: String(formData.get("avatar_url") ?? "") || null,
    })
    .eq("id", user.id);
  if (error) return { error: error.message };
  revalidatePath("/profile");
  return { message: "Profile updated." };
}
