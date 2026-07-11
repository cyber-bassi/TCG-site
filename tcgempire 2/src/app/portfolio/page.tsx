import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { redirect } from "next/navigation";
import { Trash2 } from "lucide-react";
import { createClient, getUser, isSupabaseConfigured } from "@/lib/supabase/server";
import { getCardsByIds } from "@/lib/catalog";
import { removeFromPortfolio, snapshotPortfolio } from "@/app/actions/portfolio";
import { PortfolioChart } from "@/components/portfolio-chart";
import { formatPrice, pctClass } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import type { CollectionItem } from "@/lib/types";

export const metadata: Metadata = { title: "Portfolio" };
export const dynamic = "force-dynamic";

export default async function PortfolioPage() {
  if (!isSupabaseConfigured()) {
    return (
      <div className="container max-w-3xl py-16">
        <h1 className="text-3xl font-black">Portfolio</h1>
        <p className="mt-4 rounded-xl border border-gold-500/40 bg-gold-500/10 p-4 text-sm">
          Connect Supabase to enable your collection tracker — add project keys to <code>.env.local</code> (see README), run <code>supabase/schema.sql</code>, and create an account.
        </p>
      </div>
    );
  }

  const user = await getUser();
  if (!user) redirect("/login?next=/portfolio");

  const supabase = await createClient();
  const { data: items } = await supabase
    .from("collection_items")
    .select("*")
    .eq("user_id", user.id)
    .order("added_at", { ascending: false });

  const collection = (items ?? []) as CollectionItem[];
  const cards = await getCardsByIds([...new Set(collection.map((i) => i.card_id))]);
  const cardMap = new Map(cards.map((c) => [c.id, c]));

  const rows = collection.map((item) => {
    const card = cardMap.get(item.card_id);
    const value = (card?.market_price ?? 0) * item.quantity;
    const cost = item.purchase_price * item.quantity;
    return { item, card, value, cost, gain: value - cost };
  });

  const totalValue = rows.reduce((s, r) => s + r.value, 0);
  const totalCost = rows.reduce((s, r) => s + r.cost, 0);
  const totalGain = totalValue - totalCost;
  const gainPct = totalCost > 0 ? (totalGain / totalCost) * 100 : 0;

  // Record today's snapshot, then load history for the chart.
  await snapshotPortfolio(user.id, totalValue);
  const { data: snapshots } = await supabase
    .from("portfolio_snapshots")
    .select("snapshot_date,total_value")
    .eq("user_id", user.id)
    .order("snapshot_date", { ascending: true })
    .limit(365);

  const chartData = (snapshots ?? []).map((s) => ({
    date: new Date(s.snapshot_date).toLocaleDateString("en-US", { month: "short", day: "numeric" }),
    value: Number(s.total_value),
  }));

  return (
    <div className="container py-10">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black tracking-tight text-navy-950 dark:text-white">Your portfolio</h1>
          <p className="mt-1 text-sm text-slate-500">{collection.length} holdings tracked</p>
        </div>
        <Link href="/marketplace">
          <Button variant="gold">Add cards</Button>
        </Link>
      </div>

      {/* Stats */}
      <div className="mb-8 grid gap-4 sm:grid-cols-3">
        {[
          { label: "Total value", value: formatPrice(totalValue), cls: "text-navy-900 dark:text-white" },
          { label: "Total cost basis", value: formatPrice(totalCost), cls: "text-slate-500" },
          {
            label: "Unrealized gain",
            value: `${totalGain >= 0 ? "+" : ""}${formatPrice(totalGain)} (${gainPct.toFixed(1)}%)`,
            cls: pctClass(totalGain),
          },
        ].map((s) => (
          <div key={s.label} className="rounded-xl border border-slate-200 p-5 dark:border-slate-800">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">{s.label}</p>
            <p className={`mt-1 text-2xl font-black ${s.cls}`}>{s.value}</p>
          </div>
        ))}
      </div>

      {/* Chart */}
      {chartData.length > 1 ? (
        <div className="mb-10 rounded-xl border border-slate-200 p-5 dark:border-slate-800">
          <h2 className="mb-3 text-lg font-black">Value over time</h2>
          <PortfolioChart data={chartData} />
        </div>
      ) : (
        <p className="mb-10 rounded-xl border border-dashed border-slate-300 p-5 text-sm text-slate-500 dark:border-slate-700">
          Your value chart builds automatically — one snapshot per day you visit. Check back tomorrow to see your first trend line.
        </p>
      )}

      {/* Holdings */}
      {rows.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 p-16 text-center dark:border-slate-700">
          <p className="font-semibold text-slate-500">No cards yet.</p>
          <p className="mt-1 text-sm text-slate-400">
            Browse the <Link href="/marketplace" className="font-bold underline">marketplace</Link> and hit “Add to Portfolio”.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
          <table className="w-full min-w-[720px] text-sm">
            <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-400 dark:bg-slate-900">
              <tr>
                <th className="px-4 py-3">Card</th>
                <th className="px-4 py-3">Condition</th>
                <th className="px-4 py-3 text-right">Qty</th>
                <th className="px-4 py-3 text-right">Paid</th>
                <th className="px-4 py-3 text-right">Market</th>
                <th className="px-4 py-3 text-right">Value</th>
                <th className="px-4 py-3 text-right">Gain</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {rows.map(({ item, card, value, gain }) => (
                <tr key={item.id}>
                  <td className="px-4 py-3">
                    <Link href={card ? `/cards/${card.id}` : "#"} className="flex items-center gap-3 font-semibold hover:underline">
                      {card && (
                        <span className="relative block h-12 w-9 shrink-0 overflow-hidden rounded">
                          <Image src={card.image_url} alt="" fill sizes="36px" className="object-cover" />
                        </span>
                      )}
                      <span>
                        {card?.name ?? item.card_id}
                        <span className="block text-xs font-normal text-slate-400">{card?.set_name}</span>
                      </span>
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-slate-500">{item.condition}</td>
                  <td className="px-4 py-3 text-right">{item.quantity}</td>
                  <td className="px-4 py-3 text-right">{formatPrice(item.purchase_price)}</td>
                  <td className="px-4 py-3 text-right">{formatPrice(card?.market_price ?? 0)}</td>
                  <td className="px-4 py-3 text-right font-bold">{formatPrice(value)}</td>
                  <td className={`px-4 py-3 text-right font-bold ${pctClass(gain)}`}>
                    {gain >= 0 ? "+" : ""}{formatPrice(gain)}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <form action={removeFromPortfolio}>
                      <input type="hidden" name="id" value={item.id} />
                      <button type="submit" className="text-slate-400 hover:text-red-600" aria-label="Remove">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </form>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
