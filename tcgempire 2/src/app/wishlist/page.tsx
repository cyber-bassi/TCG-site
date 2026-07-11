import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient, getUser, isSupabaseConfigured } from "@/lib/supabase/server";
import { getCardsByIds } from "@/lib/catalog";
import { CardGrid } from "@/components/card-grid";

export const metadata: Metadata = { title: "Wishlist" };
export const dynamic = "force-dynamic";

export default async function WishlistPage() {
  if (!isSupabaseConfigured()) {
    return (
      <div className="container max-w-3xl py-16">
        <h1 className="text-3xl font-black">Wishlist</h1>
        <p className="mt-4 rounded-xl border border-gold-500/40 bg-gold-500/10 p-4 text-sm">
          Connect Supabase to enable your wishlist (see README).
        </p>
      </div>
    );
  }

  const user = await getUser();
  if (!user) redirect("/login?next=/wishlist");

  const supabase = await createClient();
  const { data: items } = await supabase
    .from("wishlist_items")
    .select("card_id")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  const cards = await getCardsByIds((items ?? []).map((i) => i.card_id));

  return (
    <div className="container py-10">
      <h1 className="mb-2 text-3xl font-black tracking-tight text-navy-950 dark:text-white">Wishlist</h1>
      <p className="mb-8 text-sm text-slate-500">
        Cards you&apos;re watching. Tap the heart on any card page to add or remove.
      </p>
      {cards.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 p-16 text-center dark:border-slate-700">
          <p className="font-semibold text-slate-500">Nothing here yet.</p>
          <p className="mt-1 text-sm text-slate-400">
            Find cards in the <Link href="/marketplace" className="font-bold underline">marketplace</Link>.
          </p>
        </div>
      ) : (
        <CardGrid cards={cards} />
      )}
    </div>
  );
}
