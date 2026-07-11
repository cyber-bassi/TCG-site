import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Heart } from "lucide-react";
import { getCard, getTrending } from "@/lib/catalog";
import { getLivePrices } from "@/lib/justtcg";
import { GAME_LABELS } from "@/lib/types";
import { formatPrice, pctClass } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { AddToCartButton } from "@/components/add-to-cart-button";
import { AddToPortfolioForm } from "@/components/add-to-portfolio-form";
import { PriceHistoryChart } from "@/components/price-history-chart";
import { CardGrid } from "@/components/card-grid";
import { toggleWishlist } from "@/app/actions/portfolio";

export const revalidate = 3600;

type Params = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { id } = await params;
  const card = await getCard(id);
  if (!card) return { title: "Card not found" };
  return {
    title: `${card.name} — ${card.set_name}`,
    description: `Buy ${card.name} (${card.set_name}) from ${formatPrice(card.low_price)}. Market price ${formatPrice(card.market_price)}.`,
    openGraph: { images: [card.image_url] },
  };
}

/** Deterministic 30-day synthetic history seeded from the card id (used
 *  when JustTCG has no history for the card). */
function syntheticHistory(card: { id: string; market_price: number }) {
  let seed = [...card.id].reduce((a, c) => a + c.charCodeAt(0), 0);
  const rand = () => {
    seed = (seed * 9301 + 49297) % 233280;
    return seed / 233280;
  };
  const out: { date: string; price: number }[] = [];
  let price = card.market_price * (0.92 + rand() * 0.08);
  for (let i = 29; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    price = Math.max(0.5, price * (1 + (rand() - 0.48) * 0.03));
    out.push({ date: d.toLocaleDateString("en-US", { month: "short", day: "numeric" }), price: Number(price.toFixed(2)) });
  }
  out[out.length - 1].price = card.market_price;
  return out;
}

export default async function CardPage({ params }: Params) {
  const { id } = await params;
  const card = await getCard(id);
  if (!card) notFound();

  // Live market data from JustTCG when we have a TCGplayer ID.
  const live = card.tcgplayer_id ? await getLivePrices(card.tcgplayer_id) : null;
  const nmVariant = live?.variants?.find((v) => v.condition === "Near Mint") ?? live?.variants?.[0];
  const marketPrice = nmVariant?.price ?? card.market_price;

  const history =
    nmVariant?.priceHistory && nmVariant.priceHistory.length > 2
      ? nmVariant.priceHistory.map((pt) => ({
          date: new Date(pt.t * 1000).toLocaleDateString("en-US", { month: "short", day: "numeric" }),
          price: pt.p,
        }))
      : syntheticHistory({ id: card.id, market_price: marketPrice });

  const related = (await getTrending(9)).filter((c) => c.id !== card.id).slice(0, 4);

  return (
    <div className="container py-10">
      <div className="grid gap-10 lg:grid-cols-[420px_1fr]">
        {/* Image */}
        <div className="relative mx-auto aspect-[488/680] w-full max-w-[420px] overflow-hidden rounded-2xl border border-slate-200 shadow-xl dark:border-slate-800">
          <Image src={card.image_url} alt={card.name} fill priority sizes="420px" className="object-cover" />
        </div>

        {/* Details */}
        <div className="space-y-6">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <Badge>{GAME_LABELS[card.game]}</Badge>
              {card.rarity && <Badge variant="outline">{card.rarity}</Badge>}
              {card.foil && <Badge variant="gold">Foil</Badge>}
              {live && <Badge variant="emerald">Live price</Badge>}
            </div>
            <h1 className="mt-3 text-3xl font-black tracking-tight text-navy-950 dark:text-white md:text-4xl">
              {card.name}
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              {card.set_name}
              {card.number ? ` · #${card.number}` : ""}
              {card.set_code ? ` · ${card.set_code}` : ""}
            </p>
          </div>

          {/* Price block */}
          <div className="grid grid-cols-3 gap-4 rounded-xl border border-slate-200 p-5 dark:border-slate-800">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Market</p>
              <p className="text-2xl font-black text-navy-900 dark:text-white">{formatPrice(marketPrice)}</p>
              <p className={`text-xs font-bold ${pctClass(nmVariant?.priceChange7d ?? card.price_change_7d)}`}>
                {(nmVariant?.priceChange7d ?? card.price_change_7d) >= 0 ? "+" : ""}
                {(nmVariant?.priceChange7d ?? card.price_change_7d).toFixed(1)}% (7d)
              </p>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Low</p>
              <p className="text-2xl font-black text-emerald-600">{formatPrice(nmVariant?.minPrice7d ?? card.low_price)}</p>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">High</p>
              <p className="text-2xl font-black text-slate-500">{formatPrice(nmVariant?.maxPrice7d ?? card.high_price)}</p>
            </div>
          </div>

          <p className="leading-relaxed text-slate-600 dark:text-slate-300">{card.description}</p>

          {/* Actions */}
          <div className="space-y-3">
            <div className="flex gap-3">
              <AddToCartButton
                item={{ id: card.id, kind: "card", title: card.name, price: marketPrice, image_url: card.image_url }}
              />
              <form action={toggleWishlist}>
                <input type="hidden" name="card_id" value={card.id} />
                <button
                  type="submit"
                  className="inline-flex h-12 w-12 items-center justify-center rounded-lg border border-slate-300 hover:bg-red-50 hover:text-red-600 dark:border-slate-700 dark:hover:bg-red-950/40"
                  aria-label="Toggle wishlist"
                  title="Add to wishlist"
                >
                  <Heart className="h-5 w-5" />
                </button>
              </form>
            </div>
            <AddToPortfolioForm cardId={card.id} marketPrice={marketPrice} />
          </div>

          {/* Chart */}
          <div>
            <h2 className="mb-2 text-lg font-black text-navy-950 dark:text-white">Price history (30d)</h2>
            <PriceHistoryChart data={history} />
          </div>

          {/* Live variants */}
          {live && live.variants.length > 0 && (
            <div>
              <h2 className="mb-2 text-lg font-black text-navy-950 dark:text-white">Prices by condition</h2>
              <div className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800">
                <table className="w-full text-sm">
                  <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-400 dark:bg-slate-900">
                    <tr>
                      <th className="px-4 py-2.5">Condition</th>
                      <th className="px-4 py-2.5">Printing</th>
                      <th className="px-4 py-2.5 text-right">Price</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {live.variants.slice(0, 8).map((v) => (
                      <tr key={v.id}>
                        <td className="px-4 py-2.5 font-semibold">{v.condition}</td>
                        <td className="px-4 py-2.5 text-slate-500">{v.printing}</td>
                        <td className="px-4 py-2.5 text-right font-bold">{formatPrice(v.price)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>

      <section className="mt-16">
        <h2 className="mb-6 text-2xl font-black tracking-tight text-navy-950 dark:text-white">You may also like</h2>
        <CardGrid cards={related} />
      </section>
    </div>
  );
}
