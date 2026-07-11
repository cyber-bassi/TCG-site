"use client";

import Link from "next/link";
import { useActionState } from "react";
import { forgotPassword, type AuthState } from "@/app/actions/auth";
import { AuthCard } from "@/components/auth-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function ForgotPasswordPage() {
  const [state, action, pending] = useActionState<AuthState, FormData>(forgotPassword, null);

  return (
    <AuthCard title="Reset your password" subtitle="We'll email you a secure reset link.">
      <form action={action} className="space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="email">Email</Label>
          <Input id="email" name="email" type="email" required placeholder="you@example.com" />
        </div>
        {state?.error && <p className="text-sm font-semibold text-red-600">{state.error}</p>}
        {state?.message && <p className="text-sm font-semibold text-emerald-600">{state.message}</p>}
        <Button type="submit" className="w-full" size="lg" disabled={pending}>
          {pending ? "Sending…" : "Send reset link"}
        </Button>
        <p className="text-center text-sm text-slate-500">
          <Link href="/login" className="font-bold text-navy-700 hover:underline dark:text-navy-300">Back to sign in</Link>
        </p>
      </form>
    </AuthCard>
  );
}
