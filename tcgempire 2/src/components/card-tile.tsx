import Link from "next/link";
import Image from "next/image";
import { TrendingDown, TrendingUp } from "lucide-react";
import type { CardProduct } from "@/lib/types";
import { GAME_LABELS } from "@/lib/types";
import { formatPrice } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";

export function CardTile({ card, priority = false }: { card: CardProduct; priority?: boolean }) {
  const up = card.price_change_7d >= 0;
  return (
    <Link
      href={`/cards/${card.id}`}
      className="group flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-lg dark:border-slate-800 dark:bg-slate-900"
    >
      <div className="relative aspect-[488/680] w-full overflow-hidden bg-slate-100 dark:bg-slate-800">
        <Image
          src={card.image_url}
          alt={card.name}
          fill
          priority={priority}
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
          className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
        {card.foil && (
          <span className="absolute left-2 top-2">
            <Badge variant="gold">Foil</Badge>
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-1 p-3.5">
        <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
          {GAME_LABELS[card.game]} · {card.set_name}
        </p>
        <h3 className="line-clamp-2 text-sm font-bold leading-snug text-navy-950 group-hover:text-navy-700 dark:text-white">
          {card.name}
        </h3>
        <div className="mt-auto flex items-end justify-between pt-2">
          <div>
            <p className="text-[11px] text-slate-400">Market</p>
            <p className="text-base font-black text-navy-900 dark:text-white">
              {formatPrice(card.market_price)}
            </p>
          </div>
          <span
            className={`flex items-center gap-1 text-xs font-bold ${up ? "text-emerald-600" : "text-red-600"}`}
          >
            {up ? <TrendingUp className="h-3.5 w-3.5" /> : <TrendingDown className="h-3.5 w-3.5" />}
            {up ? "+" : ""}
            {card.price_change_7d.toFixed(1)}%
          </span>
        </div>
      </div>
    </Link>
  );
}
