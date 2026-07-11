import type { Metadata } from "next";
import Link from "next/link";
import { searchCatalog } from "@/lib/catalog";
import { GAME_LABELS, type Game } from "@/lib/types";
import { formatPrice, pctClass } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";

export const metadata: Metadata = {
  title: "Market Trends",
  description: "Weekly price movement across Magic, Pokémon, soccer cards and more.",
};
export const revalidate = 3600;

export default async function TrendsPage() {
  const { cards } = await searchCatalog({ pageSize: 100 });
  const sorted = [...cards].sort((a, b) => b.price_change_7d - a.price_change_7d);
  const gainers = sorted.filter((c) => c.price_change_7d > 0).slice(0, 10);
  const losers = sorted.filter((c) => c.price_change_7d < 0).reverse().slice(0, 10);

  const byGame = (Object.keys(GAME_LABELS) as Game[]).map((game) => {
    const gameCards = cards.filter((c) => c.game === game);
    const value = gameCards.reduce((s, c) => s + c.market_price, 0);
    const avgChange = gameCards.length
      ? gameCards.reduce((s, c) => s + c.price_change_7d, 0) / gameCards.length
      : 0;
    return { game, count: gameCards.length, value, avgChange };
  });

  function Table({ title, rows }: { title: string; rows: typeof gainers }) {
    return (
      <div>
        <h2 className="mb-4 text-lg font-black">{title}</h2>
        <div className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-400 dark:bg-slate-900">
              <tr>
                <th className="px-4 py-2.5">Card</th>
                <th className="px-4 py-2.5 text-right">Market</th>
                <th className="px-4 py-2.5 text-right">7d</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {rows.map((c) => (
                <tr key={c.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                  <td className="px-4 py-2.5">
                    <Link href={`/cards/${c.id}`} className="font-semibold hover:underline">
                      {c.name}
                      <span className="block text-xs font-normal text-slate-400">{c.set_name}</span>
                    </Link>
                  </td>
                  <td className="px-4 py-2.5 text-right font-bold">{formatPrice(c.market_price)}</td>
                  <td className={`px-4 py-2.5 text-right font-black ${pctClass(c.price_change_7d)}`}>
                    {c.price_change_7d > 0 ? "+" : ""}{c.price_change_7d.toFixed(1)}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  return (
    <div className="container py-10">
      <h1 className="text-3xl font-black tracking-tight text-navy-950 dark:text-white">Market trends</h1>
      <p className="mt-1 text-sm text-slate-500">Seven-day price movement across the catalog. Updated hourly.</p>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {byGame.map((g) => (
          <Link
            key={g.game}
            href={`/marketplace?game=${g.game}`}
            className="rounded-xl border border-slate-200 p-5 transition-colors hover:border-gold-500/60 dark:border-slate-800"
          >
            <div className="flex items-center justify-between">
              <p className="font-bold">{GAME_LABELS[g.game]}</p>
              <Badge variant="outline">{g.count} cards</Badge>
            </div>
            <p className="mt-2 text-2xl font-black">{formatPrice(g.value)}</p>
            <p className={`text-xs font-bold ${pctClass(g.avgChange)}`}>
              {g.avgChange > 0 ? "+" : ""}{g.avgChange.toFixed(1)}% avg (7d)
            </p>
          </Link>
        ))}
      </div>

      <div className="mt-12 grid gap-10 lg:grid-cols-2">
        <Table title="📈 Top gainers (7d)" rows={gainers} />
        <Table title="📉 Top losers (7d)" rows={losers} />
      </div>
    </div>
  );
}
