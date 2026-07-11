import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { createClient, getUser, isSupabaseConfigured } from "@/lib/supabase/server";
import { formatPrice, formatDate } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import type { Order, OrderItem } from "@/lib/types";

export const metadata: Metadata = { title: "Order history" };
export const dynamic = "force-dynamic";

const STATUS_VARIANT: Record<Order["status"], "emerald" | "gold" | "default" | "red" | "outline"> = {
  paid: "emerald",
  pending: "gold",
  shipped: "default",
  completed: "emerald",
  cancelled: "red",
};

export default async function OrdersPage() {
  if (!isSupabaseConfigured()) {
    return (
      <div className="container max-w-3xl py-16">
        <h1 className="text-3xl font-black">Orders</h1>
        <p className="mt-4 rounded-xl border border-gold-500/40 bg-gold-500/10 p-4 text-sm">
          Connect Supabase to enable order history (see README).
        </p>
      </div>
    );
  }

  const user = await getUser();
  if (!user) redirect("/login?next=/orders");

  const supabase = await createClient();

  // Purchases
  const { data: purchases } = await supabase
    .from("orders")
    .select("*, order_items(*)")
    .eq("buyer_id", user.id)
    .order("created_at", { ascending: false });

  // Sales (order items where you are the seller)
  const { data: sales } = await supabase
    .from("order_items")
    .select("*")
    .eq("seller_id", user.id);

  const orders = (purchases ?? []) as Order[];
  const saleItems = (sales ?? []) as OrderItem[];

  return (
    <div className="container max-w-4xl py-10">
      <h1 className="mb-8 text-3xl font-black tracking-tight text-navy-950 dark:text-white">Order history</h1>

      <section className="mb-12">
        <h2 className="mb-4 text-lg font-black">Purchases</h2>
        {orders.length === 0 ? (
          <p className="rounded-xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-400 dark:border-slate-700">
            No purchases yet.
          </p>
        ) : (
          <ul className="space-y-4">
            {orders.map((order) => (
              <li key={order.id} className="rounded-xl border border-slate-200 p-5 dark:border-slate-800">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs text-slate-400">
                    Order <span className="font-mono">{order.id.slice(0, 8)}</span> · {formatDate(order.created_at)}
                  </p>
                  <div className="flex items-center gap-3">
                    <Badge variant={STATUS_VARIANT[order.status]}>{order.status}</Badge>
                    <p className="font-black">{formatPrice(Number(order.total))}</p>
                  </div>
                </div>
                <ul className="space-y-1 text-sm">
                  {order.order_items?.map((item) => (
                    <li key={item.id} className="flex justify-between">
                      <span className="text-slate-600 dark:text-slate-300">
                        {item.quantity}× {item.title}
                      </span>
                      <span className="font-semibold">{formatPrice(Number(item.unit_price) * item.quantity)}</span>
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section>
        <h2 className="mb-4 text-lg font-black">Sales</h2>
        {saleItems.length === 0 ? (
          <p className="rounded-xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-400 dark:border-slate-700">
            No sales yet — <a href="/sell" className="font-bold underline">list a card</a> to get started.
          </p>
        ) : (
          <ul className="space-y-2">
            {saleItems.map((item) => (
              <li key={item.id} className="flex items-center justify-between rounded-xl border border-slate-200 p-4 text-sm dark:border-slate-800">
                <span className="font-semibold">{item.quantity}× {item.title}</span>
                <span className="font-black text-emerald-600">{formatPrice(Number(item.unit_price) * item.quantity)}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
