"use client";

import { useState } from "react";
import { ShoppingCart, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCart } from "@/store/cart";
import type { CartItem } from "@/lib/types";

export function AddToCartButton({
  item,
  label = "Buy Now",
  variant = "gold",
}: {
  item: Omit<CartItem, "quantity">;
  label?: string;
  variant?: "gold" | "default" | "outline";
}) {
  const add = useCart((s) => s.add);
  const [added, setAdded] = useState(false);

  return (
    <Button
      variant={variant}
      size="lg"
      className="w-full"
      onClick={() => {
        add(item);
        setAdded(true);
        setTimeout(() => setAdded(false), 1500);
      }}
    >
      {added ? <Check className="h-5 w-5" /> : <ShoppingCart className="h-5 w-5" />}
      {added ? "Added to cart" : label}
    </Button>
  );
}
