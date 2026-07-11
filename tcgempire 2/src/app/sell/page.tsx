import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { createClient, getUser, isSupabaseConfigured } from "@/lib/supabase/server";
import { SellForm } from "@/components/sell-form";
import { cancelListing } from "@/app/actions/listings";
import { formatPrice, formatDate } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import type { Listing } from "@/lib/types";

export const metadata: Metadata = { title: "Sell your cards" };
export const dynamic = "force-dynamic";

export default async function SellPage() {
  if (!isSupabaseConfigured()) {
    return (
      <div className="container max-w-3xl py-16">
        <h1 className="text-3xl font-black">Sell your cards</h1>
        <p className="mt-4 rounded-xl border border-gold-500/40 bg-gold-500/10 p-4 text-sm">
          Connect Supabase to enable selling (see README).
        </p>
      </div>
    );
  }

  const user = await getUser();
  if (!user) redirect("/login?next=/sell");

  const supabase = await createClient();
  const { data } = await supabase
    .from("listings")
    .select("*")
    .eq("seller_id", user.id)
    .order("created_at", { ascending: false });
  const listings = (data ?? []) as Listing[];

  return (
    <div className="container max-w-4xl py-10">
      <h1 className="text-3xl font-black tracking-tight text-navy-950 dark:text-white">Sell your cards</h1>
      <p className="mt-1 text-sm text-slate-500">
        List a card in under a minute. TcgEmpire takes 0% commission during launch.
      </p>

      <div className="mt-8 grid gap-10 lg:grid-cols-2">
        <SellForm />

        <div>
          <h2 className="mb-4 text-lg font-black">Your listings</h2>
          {listings.length === 0 ? (
            <p className="rounded-xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-400 dark:border-slate-700">
              No listings yet — your first one will appear here.
            </p>
          ) : (
            <ul className="space-y-3">
              {listings.map((l) => (
                <li key={l.id} className="flex items-center gap-4 rounded-xl border border-slate-200 p-4 dark:border-slate-800">
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-bold">{l.title}</p>
                    <p className="text-xs text-slate-400">
                      {l.condition} · {formatDate(l.created_at)}
                    </p>
                  </div>
                  <p className="font-black">{formatPrice(l.price)}</p>
                  <Badge variant={l.status === "active" ? "emerald" : l.status === "sold" ? "gold" : "red"}>
                    {l.status}
                  </Badge>
                  {l.status === "active" && (
                    <form action={cancelListing}>
                      <input type="hidden" name="id" value={l.id} />
                      <button type="submit" className="text-xs font-semibold text-red-600 hover:underline">
                        Cancel
                      </button>
                    </form>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
