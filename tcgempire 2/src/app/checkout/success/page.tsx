"use client";

import Link from "next/link";
import { useEffect } from "react";
import { CheckCircle2 } from "lucide-react";
import { useCart } from "@/store/cart";
import { Button } from "@/components/ui/button";

export default function CheckoutSuccessPage() {
  const clear = useCart((s) => s.clear);
  useEffect(() => clear(), [clear]);

  return (
    <div className="container flex min-h-[60vh] flex-col items-center justify-center gap-5 py-16 text-center">
      <CheckCircle2 className="h-16 w-16 text-emerald-500" />
      <h1 className="text-3xl font-black tracking-tight">Payment received</h1>
      <p className="max-w-md text-slate-500">
        Your order is confirmed. You&apos;ll find it in your order history, and the seller has been notified to ship.
      </p>
      <div className="flex gap-3">
        <Link href="/orders"><Button>View orders</Button></Link>
        <Link href="/marketplace"><Button variant="outline">Keep browsing</Button></Link>
      </div>
    </div>
  );
}
