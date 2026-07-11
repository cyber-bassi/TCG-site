import type { CardProduct } from "@/lib/types";
import { CardTile } from "@/components/card-tile";

export function CardGrid({ cards, priorityCount = 0 }: { cards: CardProduct[]; priorityCount?: number }) {
  if (cards.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-slate-300 p-16 text-center dark:border-slate-700">
        <p className="font-semibold text-slate-500">No cards match your search.</p>
        <p className="mt-1 text-sm text-slate-400">Try a broader query or clear some filters.</p>
      </div>
    );
  }
  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
      {cards.map((card, i) => (
        <CardTile key={card.id} card={card} priority={i < priorityCount} />
      ))}
    </div>
  );
}
