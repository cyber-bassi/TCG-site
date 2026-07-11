import Link from "next/link";
import { cn } from "@/lib/utils";

/** TcgEmpire text logo with a subtle stacked-card mark. */
export function Logo({ className }: { className?: string }) {
  return (
    <Link href="/" className={cn("group flex items-center gap-2.5", className)}>
      <span className="relative block h-8 w-8" aria-hidden>
        <span className="absolute inset-0 -rotate-6 rounded-md border-2 border-gold-500 bg-white transition-transform group-hover:-rotate-12 dark:bg-slate-900" />
        <span className="absolute inset-0 rotate-3 rounded-md bg-navy-900 transition-transform group-hover:rotate-6 dark:bg-navy-700">
          <span className="absolute left-1.5 top-1 text-[10px] font-black leading-none text-gold-400">TE</span>
        </span>
      </span>
      <span className="text-xl font-black tracking-tight text-navy-950 dark:text-white">
        Tcg<span className="text-gold-500">Empire</span>
      </span>
    </Link>
  );
}
