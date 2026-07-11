"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";

export type ActionState = { error?: string; message?: string } | null;

const NOT_CONFIGURED = "Connect Supabase to save your collection (see README).";

async function requireUser() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return { supabase, user };
}

export async function addToPortfolio(_prev: ActionState, formData: FormData): Promise<ActionState> {
  if (!isSupabaseConfigured()) return { error: NOT_CONFIGURED };
  const { supabase, user } = await requireUser();
  if (!user) redirect("/login?next=/portfolio");

  const { error } = await supabase.from("collection_items").insert({
    user_id: user.id,
    card_id: String(formData.get("card_id")),
    quantity: Number(formData.get("quantity") || 1),
    condition: String(formData.get("condition") || "Near Mint"),
    purchase_price: Number(formData.get("purchase_price") || 0),
    notes: String(formData.get("notes") ?? ""),
  });
  if (error) return { error: error.message };
  revalidatePath("/portfolio");
  return { message: "Added to your portfolio." };
}

export async function removeFromPortfolio(formData: FormData) {
  if (!isSupabaseConfigured()) return;
  const { supabase, user } = await requireUser();
  if (!user) return;
  await supabase
    .from("collection_items")
    .delete()
    .eq("id", String(formData.get("id")))
    .eq("user_id", user.id);
  revalidatePath("/portfolio");
}

export async function toggleWishlist(formData: FormData) {
  if (!isSupabaseConfigured()) redirect("/login");
  const { supabase, user } = await requireUser();
  if (!user) redirect(`/login?next=/wishlist`);

  const cardId = String(formData.get("card_id"));
  const { data: existing } = await supabase
    .from("wishlist_items")
    .select("id")
    .eq("user_id", user.id)
    .eq("card_id", cardId)
    .maybeSingle();

  if (existing) {
    await supabase.from("wishlist_items").delete().eq("id", existing.id);
  } else {
    await supabase.from("wishlist_items").insert({ user_id: user.id, card_id: cardId });
  }
  revalidatePath("/wishlist");
  revalidatePath(`/cards/${cardId}`);
}

/** Records today's portfolio value snapshot (used by the value chart). */
export async function snapshotPortfolio(userId: string, totalValue: number) {
  if (!isSupabaseConfigured()) return;
  const supabase = await createClient();
  await supabase
    .from("portfolio_snapshots")
    .upsert(
      { user_id: userId, total_value: totalValue, snapshot_date: new Date().toISOString().slice(0, 10) },
      { onConflict: "user_id,snapshot_date" }
    );
}
