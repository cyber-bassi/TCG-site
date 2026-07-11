import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";

export function Pagination({
  page,
  total,
  pageSize,
  buildHref,
}: {
  page: number;
  total: number;
  pageSize: number;
  buildHref: (page: number) => string;
}) {
  const pages = Math.max(1, Math.ceil(total / pageSize));
  if (pages <= 1) return null;

  const linkClass =
    "inline-flex h-9 min-w-9 items-center justify-center rounded-lg border border-slate-300 px-2 text-sm font-semibold hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800";

  return (
    <nav className="flex items-center justify-center gap-2 pt-8" aria-label="Pagination">
      {page > 1 && (
        <Link href={buildHref(page - 1)} className={linkClass} aria-label="Previous page">
          <ChevronLeft className="h-4 w-4" />
        </Link>
      )}
      {Array.from({ length: pages }, (_, i) => i + 1).map((p) => (
        <Link
          key={p}
          href={buildHref(p)}
          className={
            p === page
              ? "inline-flex h-9 min-w-9 items-center justify-center rounded-lg bg-navy-900 px-2 text-sm font-bold text-white dark:bg-white dark:text-navy-950"
              : linkClass
          }
          aria-current={p === page ? "page" : undefined}
        >
          {p}
        </Link>
      ))}
      {page < pages && (
        <Link href={buildHref(page + 1)} className={linkClass} aria-label="Next page">
          <ChevronRight className="h-4 w-4" />
        </Link>
      )}
    </nav>
  );
}
