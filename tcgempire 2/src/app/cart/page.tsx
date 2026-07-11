"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";
import { Minus, Plus, Trash2, Lock } from "lucide-react";
import { useCart, cartTotal } from "@/store/cart";
import { formatPrice } from "@/lib/utils";
import { Button } from "@/components/ui/button";

export default function CartPage() {
  const { items, remove, setQuantity, clear } = useCart();
  const [mounted, setMounted] = useState(false);
  const [checkingOut, setCheckingOut] = useState(false);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => setMounted(true), []);

  if (!mounted) return <div className="container py-16" />;

  async function checkout() {
    setCheckingOut(true);
    setError(null);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Checkout failed");
      window.location.href = data.url; // Stripe-hosted checkout (test mode)
    } catch (e) {
      setError(e instanceof Error ? e.message : "Checkout failed");
      setCheckingOut(false);
    }
  }

  const total = cartTotal(items);

  return (
    <div className="container max-w-4xl py-10">
      <h1 className="mb-8 text-3xl font-black tracking-tight text-navy-950 dark:text-white">Your cart</h1>

      {items.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 p-16 text-center dark:border-slate-700">
          <p className="font-semibold text-slate-500">Your cart is empty.</p>
          <Link href="/marketplace" className="mt-2 inline-block text-sm font-bold text-gold-600 hover:underline">
            Browse the marketplace →
          </Link>
        </div>
      ) : (
        <div className="grid gap-8 md:grid-cols-[1fr_300px]">
          <ul className="space-y-4">
            {items.map((item) => (
              <li key={item.id} className="flex items-center gap-4 rounded-xl border border-slate-200 p-4 dark:border-slate-800">
                <span className="relative block h-20 w-14 shrink-0 overflow-hidden rounded-md">
                  <Image src={item.image_url} alt="" fill sizes="56px" className="object-cover" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-bold">{item.title}</p>
                  <p className="text-sm text-slate-400">{formatPrice(item.price)} each</p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setQuantity(item.id, item.quantity - 1)}
                    className="rounded-md border border-slate-300 p-1 hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800"
                    aria-label="Decrease quantity"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="w-6 text-center font-bold">{item.quantity}</span>
                  <button
                    onClick={() => setQuantity(item.id, item.quantity + 1)}
                    className="rounded-md border border-slate-300 p-1 hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800"
                    aria-label="Increase quantity"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
                <p className="w-24 text-right font-black">{formatPrice(item.price * item.quantity)}</p>
                <button onClick={() => remove(item.id)} className="text-slate-400 hover:text-red-600" aria-label="Remove">
                  <Trash2 className="h-4 w-4" />
                </button>
              </li>
            ))}
          </ul>

          <div className="h-fit space-y-4 rounded-xl border border-slate-200 p-6 dark:border-slate-800">
            <div className="flex justify-between text-sm">
              <span className="text-slate-500">Subtotal</span>
              <span className="font-bold">{formatPrice(total)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-slate-500">Shipping</span>
              <span className="font-bold text-emerald-600">Free</span>
            </div>
            <div className="flex justify-between border-t border-slate-200 pt-4 text-lg dark:border-slate-800">
              <span className="font-bold">Total</span>
              <span className="font-black">{formatPrice(total)}</span>
            </div>
            {error && <p className="text-sm font-semibold text-red-600">{error}</p>}
            <Button variant="gold" size="lg" className="w-full" onClick={checkout} disabled={checkingOut}>
              <Lock className="h-4 w-4" />
              {checkingOut ? "Redirecting…" : "Checkout"}
            </Button>
            <button onClick={clear} className="w-full text-center text-xs font-semibold text-slate-400 hover:text-red-600">
              Clear cart
            </button>
            <p className="text-center text-[11px] text-slate-400">Secure payment via Stripe. Test mode until you add live keys.</p>
          </div>
        </div>
      )}
    </div>
  );
}
