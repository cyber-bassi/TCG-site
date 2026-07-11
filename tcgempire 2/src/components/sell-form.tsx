"use client";

import { useActionState } from "react";
import { createListing, type ActionState } from "@/app/actions/listings";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { CONDITIONS } from "@/lib/types";

export function SellForm() {
  const [state, action, pending] = useActionState<ActionState, FormData>(createListing, null);

  return (
    <form action={action} className="space-y-4 rounded-2xl border border-slate-200 p-6 dark:border-slate-800">
      <h2 className="text-lg font-black">New listing</h2>
      <div className="space-y-1.5">
        <Label htmlFor="s-title">Card title</Label>
        <Input id="s-title" name="title" required placeholder="e.g. Charizard Base Set 4/102 Unlimited" />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label htmlFor="s-price">Price (USD)</Label>
          <Input id="s-price" name="price" type="number" step="0.01" min="0.5" required placeholder="99.00" />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="s-qty">Quantity</Label>
          <Input id="s-qty" name="quantity" type="number" min={1} defaultValue={1} />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label htmlFor="s-cond">Condition</Label>
          <Select id="s-cond" name="condition" defaultValue="Near Mint">
            {CONDITIONS.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="s-print">Printing</Label>
          <Select id="s-print" name="printing" defaultValue="Normal">
            <option>Normal</option>
            <option>Foil</option>
            <option>Holo</option>
            <option>Reverse Holo</option>
            <option>1st Edition</option>
          </Select>
        </div>
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="s-desc">Description</Label>
        <Textarea id="s-desc" name="description" placeholder="Centering, surface, edges, whitening…" />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="s-img">Photo (max 5 MB)</Label>
        <Input id="s-img" name="image" type="file" accept="image/*" className="pt-2" />
      </div>
      {state?.error && <p className="text-sm font-semibold text-red-600">{state.error}</p>}
      {state?.message && <p className="text-sm font-semibold text-emerald-600">{state.message}</p>}
      <Button type="submit" variant="gold" size="lg" className="w-full" disabled={pending}>
        {pending ? "Publishing…" : "Publish listing"}
      </Button>
    </form>
  );
}
