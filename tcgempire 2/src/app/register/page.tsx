"use client";

import Link from "next/link";
import { useActionState } from "react";
import { signUp, resendConfirmation, type AuthState } from "@/app/actions/auth";
import { AuthCard } from "@/components/auth-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function RegisterPage() {
  const [state, action, pending] = useActionState<AuthState, FormData>(signUp, null);
  const [resendState, resendAction, resendPending] = useActionState<AuthState, FormData>(resendConfirmation, null);

  return (
    <AuthCard title="Create your account" subtitle="Track, buy and sell — free forever.">
      {state?.message ? (
        <div className="space-y-4 text-center">
          <p className="rounded-lg bg-emerald-50 p-4 text-sm font-semibold text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400">
            {state.message}
          </p>
          <form action={resendAction} className="space-y-2">
            <Input name="email" type="email" required placeholder="you@example.com" aria-label="Email for resend" />
            <Button type="submit" variant="outline" className="w-full" disabled={resendPending}>
              {resendPending ? "Resending…" : "Resend confirmation email"}
            </Button>
            {resendState?.message && <p className="text-xs text-emerald-600">{resendState.message}</p>}
            {resendState?.error && <p className="text-xs text-red-600">{resendState.error}</p>}
          </form>
        </div>
      ) : (
        <form action={action} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="username">Username</Label>
            <Input id="username" name="username" required minLength={3} maxLength={24} placeholder="cardemperor" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="email">Email</Label>
            <Input id="email" name="email" type="email" autoComplete="email" required placeholder="you@example.com" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="password">Password</Label>
            <Input id="password" name="password" type="password" autoComplete="new-password" required minLength={8} placeholder="At least 8 characters" />
          </div>
          {state?.error && <p className="text-sm font-semibold text-red-600">{state.error}</p>}
          <Button type="submit" className="w-full" size="lg" disabled={pending}>
            {pending ? "Creating account…" : "Create account"}
          </Button>
          <p className="text-center text-xs text-slate-400">
            By signing up you agree to our <Link href="/terms" className="underline">Terms</Link> and{" "}
            <Link href="/privacy" className="underline">Privacy Policy</Link>.
          </p>
          <p className="text-center text-sm text-slate-500">
            Already have an account?{" "}
            <Link href="/login" className="font-bold text-navy-700 hover:underline dark:text-navy-300">Sign in</Link>
          </p>
        </form>
      )}
    </AuthCard>
  );
}
