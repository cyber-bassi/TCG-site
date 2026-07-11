// Stripe Checkout (test mode) — creates a hosted checkout session from
// the cart and records a pending order in Supabase when signed in.

import { NextResponse } from "next/server";
import Stripe from "stripe";
import { createClient, getUser, isSupabaseConfigured } from "@/lib/supabase/server";
import type { CartItem } from "@/lib/types";

export async function POST(request: Request) {
  if (!process.env.STRIPE_SECRET_KEY) {
    return NextResponse.json(
      { error: "Stripe is not configured yet. Add STRIPE_SECRET_KEY to .env.local (see README)." },
      { status: 501 }
    );
  }

  const { items } = (await request.json()) as { items: CartItem[] };
  if (!items?.length) {
    return NextResponse.json({ error: "Cart is empty." }, { status: 400 });
  }

  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    line_items: items.map((item) => ({
      price_data: {
        currency: "usd",
        product_data: { name: item.title, images: item.image_url.startsWith("https") ? [item.image_url] : [] },
        unit_amount: Math.round(item.price * 100),
      },
      quantity: item.quantity,
    })),
    success_url: `${siteUrl}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${siteUrl}/cart`,
  });

  // Record a pending order for signed-in buyers.
  if (isSupabaseConfigured()) {
    const user = await getUser();
    if (user) {
      const supabase = await createClient();
      const total = items.reduce((s, i) => s + i.price * i.quantity, 0);
      const { data: order } = await supabase
        .from("orders")
        .insert({ buyer_id: user.id, total, stripe_session_id: session.id })
        .select("id")
        .single();
      if (order) {
        await supabase.from("order_items").insert(
          items.map((i) => ({
            order_id: order.id,
            card_id: i.kind === "card" ? i.id : null,
            listing_id: i.kind === "listing" ? i.id : null,
            seller_id: i.sellerId ?? null,
            title: i.title,
            unit_price: i.price,
            quantity: i.quantity,
          }))
        );
      }
    }
  }

  return NextResponse.json({ url: session.url });
}
