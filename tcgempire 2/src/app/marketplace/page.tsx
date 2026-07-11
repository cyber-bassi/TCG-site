import type { Metadata } from "next";
import { Suspense } from "react";
import { searchCatalog } from "@/lib/catalog";
import type { Game } from "@/lib/types";
import { CardGrid } from "@/components/card-grid";
import { Pagination } from "@/components/pagination";
import { MarketplaceFilters } from "@/components/marketplace-filters";
import { SearchBar } from "@/components/search-bar";
import { SortSelect } from "@/components/sort-select";

export const metadata: Metadata = {
  title: "Marketplace",
  description: "Search and buy singles across Magic: The Gathering, Pokémon TCG, soccer cards and more.",
};

type SP = { [key: string]: string | string[] | undefined };
const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

export default async function MarketplacePage({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const q = first(sp.q) ?? "";
  const game = (first(sp.game) as Game | undefined) ?? "all";
  const sort = (first(sp.sort) as "popular" | "price-asc" | "price-desc" | "newest" | "movers") ?? "popular";
  const page = Number(first(sp.page) ?? 1);
  const min = first(sp.min);
  const max = first(sp.max);

  const result = await searchCatalog({
    q,
    game,
    sort,
    page,
    pageSize: 12,
    rarity: first(sp.rarity),
    foil: (first(sp.foil) as "any" | "foil" | "nonfoil") ?? "any",
    minPrice: min ? Number(min) : undefined,
    maxPrice: max ? Number(max) : undefined,
  });

  const buildHref = (p: number) => {
    const next = new URLSearchParams();
    Object.entries(sp).forEach(([k, v]) => {
      const val = first(v);
      if (val) next.set(k, val);
    });
    next.set("page", String(p));
    return `/marketplace?${next.toString()}`;
  };

  return (
    <div className="container py-10">
      <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-black tracking-tight text-navy-950 dark:text-white">Marketplace</h1>
          <p className="mt-1 text-sm text-slate-500">
            {result.total} result{result.total === 1 ? "" : "s"}
            {q ? ` for “${q}”` : ""}
          </p>
        </div>
        <div className="w-full max-w-md">
          <SearchBar defaultValue={q} />
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-[240px_1fr]">
        <Suspense>
          <MarketplaceFilters />
        </Suspense>
        <div>
          <div className="mb-4 flex justify-end">
            <Suspense>
              <SortSelect />
            </Suspense>
          </div>
          <CardGrid cards={result.cards} priorityCount={4} />
          <Pagination page={result.page} total={result.total} pageSize={result.pageSize} buildHref={buildHref} />
        </div>
      </div>
    </div>
  );
}
