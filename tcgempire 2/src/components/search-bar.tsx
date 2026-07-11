"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Search } from "lucide-react";
import { cn } from "@/lib/utils";

export function SearchBar({
  className,
  placeholder = "Search cards, sets, players…",
  defaultValue = "",
  large = false,
}: {
  className?: string;
  placeholder?: string;
  defaultValue?: string;
  large?: boolean;
}) {
  const router = useRouter();
  const [q, setQ] = useState(defaultValue);

  return (
    <form
      className={cn("relative w-full", className)}
      onSubmit={(e) => {
        e.preventDefault();
        router.push(`/marketplace?q=${encodeURIComponent(q)}`);
      }}
      role="search"
    >
      <Search
        className={cn(
          "pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400",
          large ? "h-5 w-5" : "h-4 w-4"
        )}
      />
      <input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder={placeholder}
        aria-label="Search cards"
        className={cn(
          "w-full rounded-full border border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-gold-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100",
          large ? "h-14 pl-12 pr-32 text-base shadow-lg" : "h-10 pl-10 pr-4 text-sm"
        )}
      />
      {large && (
        <button
          type="submit"
          className="absolute right-2 top-1/2 h-10 -translate-y-1/2 rounded-full bg-navy-900 px-6 text-sm font-semibold text-white transition-colors hover:bg-navy-800"
        >
          Search
        </button>
      )}
    </form>
  );
}
