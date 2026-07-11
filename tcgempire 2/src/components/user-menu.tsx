"use client";

import Link from "next/link";
import { useState, useRef, useEffect } from "react";
import { User, LogOut, LayoutGrid, Heart, Package, Settings } from "lucide-react";
import { signOut } from "@/app/actions/auth";

export function UserMenu({ email }: { email: string | null }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  if (!email) {
    return (
      <Link
        href="/login"
        className="inline-flex h-9 items-center rounded-lg bg-navy-900 px-4 text-sm font-semibold text-white hover:bg-navy-800 dark:bg-white dark:text-navy-950 dark:hover:bg-navy-100"
      >
        Sign in
      </Link>
    );
  }

  const items = [
    { href: "/profile", label: "Profile", icon: Settings },
    { href: "/portfolio", label: "Portfolio", icon: LayoutGrid },
    { href: "/wishlist", label: "Wishlist", icon: Heart },
    { href: "/orders", label: "Orders", icon: Package },
  ];

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((o) => !o)}
        className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-navy-100 text-navy-800 hover:bg-navy-200 dark:bg-navy-800 dark:text-navy-100"
        aria-label="Account menu"
        aria-expanded={open}
      >
        <User className="h-5 w-5" />
      </button>
      {open && (
        <div className="absolute right-0 top-12 w-56 rounded-xl border border-slate-200 bg-white p-2 shadow-xl dark:border-slate-800 dark:bg-slate-900">
          <p className="truncate px-3 py-2 text-xs text-slate-500">{email}</p>
          {items.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setOpen(false)}
              className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <item.icon className="h-4 w-4" /> {item.label}
            </Link>
          ))}
          <form action={signOut}>
            <button
              type="submit"
              className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40"
            >
              <LogOut className="h-4 w-4" /> Sign out
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
