import Link from "next/link";
import { ArrowRight, Flame, LineChart, TrendingDown } from "lucide-react";
import { Hero } from "@/components/hero";
import { CardGrid } from "@/components/card-grid";
import { CardTile } from "@/components/card-tile";
import { getTrending, getPriceDrops, getTopMovers } from "@/lib/catalog";
import { formatPrice, pctClass } from "@/lib/utils";

export const revalidate = 3600;

function SectionHeader({
  icon: Icon,
  title,
  subtitle,
  href,
}: {
  icon: React.ElementType;
  title: string;
  subtitle: string;
  href: string;
}) {
  return (
    <div className="mb-6 flex items-end justify-between">
      <div>
        <h2 className="flex items-center gap-2 text-2xl font-black tracking-tight text-navy-950 dark:text-white">
          <Icon className="h-6 w-6 text-gold-500" /> {title}
        </h2>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{subtitle}</p>
      </div>
      <Link
        href={href}
        className="hidden items-center gap-1 text-sm font-bold text-navy-700 hover:underline dark:text-navy-300 sm:flex"
      >
        View all <ArrowRight className="h-4 w-4" />
      </Link>
    </div>
  );
}

export default async function HomePage() {
  const [trending, drops, movers] = await Promise.all([
    getTrending(8),
    getPriceDrops(4),
    getTopMovers(5),
  ]);

  return (
    <>
      <Hero />

      {/* Trending */}
      <section className="container py-16">
        <SectionHeader
          icon={Flame}
          title="Trending now"
          subtitle="The most-watched cards across the Empire this week."
          href="/marketplace"
        />
        <CardGrid cards={trending} priorityCount={4} />
      </section>

      {/* Movers + Drops */}
      <section className="border-y border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-900/50">
        <div className="container grid gap-12 py-16 lg:grid-cols-2">
          <div>
            <SectionHeader
              icon={LineChart}
              title="Top movers (7d)"
              subtitle="Biggest gainers by weekly price change."
              href="/trends"
            />
            <ul className="divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-900">
              {movers.map((c, i) => (
                <li key={c.id}>
                  <Link
                    href={`/cards/${c.id}`}
                    className="flex items-center gap-4 p-4 hover:bg-slate-50 dark:hover:bg-slate-800/60"
                  >
                    <span className="w-5 text-sm font-black text-slate-300">{i + 1}</span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-bold">{c.name}</p>
                      <p className="truncate text-xs text-slate-400">{c.set_name}</p>
                    </div>
                    <p className="text-sm font-bold">{formatPrice(c.market_price)}</p>
                    <p className={`w-16 text-right text-sm font-black ${pctClass(c.price_change_7d)}`}>
                      {c.price_change_7d > 0 ? "+" : ""}
                      {c.price_change_7d.toFixed(1)}%
                    </p>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <SectionHeader
              icon={TrendingDown}
              title="Recent price drops"
              subtitle="Buy-the-dip opportunities spotted by the market."
              href="/marketplace?sort=price-asc"
            />
            <div className="grid grid-cols-2 gap-4">
              {drops.map((c) => (
                <CardTile key={c.id} card={c} />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Value props */}
      <section className="container grid gap-6 py-16 md:grid-cols-3">
        {[
          {
            title: "Track your portfolio",
            body: "Add every card you own with condition and purchase price. Watch total value update in real time with historical charts.",
            href: "/portfolio",
            cta: "Start tracking",
          },
          {
            title: "Sell in minutes",
            body: "List a card with photos, set your price and condition, and reach collectors across every major game.",
            href: "/sell",
            cta: "Create a listing",
          },
          {
            title: "Live market data",
            body: "Prices powered by real market feeds — market, low and high, with 7-day movement on every card.",
            href: "/trends",
            cta: "Explore trends",
          },
        ].map((v) => (
          <div
            key={v.title}
            className="flex flex-col rounded-xl border border-slate-200 p-7 dark:border-slate-800"
          >
            <h3 className="text-lg font-black text-navy-950 dark:text-white">{v.title}</h3>
            <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-500 dark:text-slate-400">
              {v.body}
            </p>
            <Link
              href={v.href}
              className="mt-5 inline-flex items-center gap-1 text-sm font-bold text-gold-600 hover:underline"
            >
              {v.cta} <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        ))}
      </section>
    </>
  );
}
