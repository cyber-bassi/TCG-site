"use client";

import { useActionState, useState } from "react";
import { FolderPlus } from "lucide-react";
import { addToPortfolio, type ActionState } from "@/app/actions/portfolio";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { CONDITIONS } from "@/lib/types";

export function AddToPortfolioForm({ cardId, marketPrice }: { cardId: string; marketPrice: number }) {
  const [open, setOpen] = useState(false);
  const [state, action, pending] = useActionState<ActionState, FormData>(addToPortfolio, null);

  if (!open) {
    return (
      <Button variant="outline" size="lg" className="w-full" onClick={() => setOpen(true)}>
        <FolderPlus className="h-5 w-5" /> Add to Portfolio
      </Button>
    );
  }

  return (
    <form action={action} className="space-y-3 rounded-xl border border-slate-200 p-4 dark:border-slate-800">
      <input type="hidden" name="card_id" value={cardId} />
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1">
          <Label htmlFor="p-qty">Quantity</Label>
          <Input id="p-qty" name="quantity" type="number" min={1} defaultValue={1} required />
        </div>
        <div className="space-y-1">
          <Label htmlFor="p-price">Paid (each)</Label>
          <Input id="p-price" name="purchase_price" type="number" step="0.01" min={0} defaultValue={marketPrice.toFixed(2)} />
        </div>
      </div>
      <div className="space-y-1">
        <Label htmlFor="p-cond">Condition</Label>
        <Select id="p-cond" name="condition" defaultValue="Near Mint">
          {CONDITIONS.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </Select>
      </div>
      <div className="space-y-1">
        <Label htmlFor="p-notes">Notes</Label>
        <Input id="p-notes" name="notes" placeholder="e.g. bought at LGS" />
      </div>
      {state?.error && <p className="text-sm font-semibold text-red-600">{state.error}</p>}
      {state?.message && <p className="text-sm font-semibold text-emerald-600">{state.message}</p>}
      <div className="flex gap-2">
        <Button type="submit" disabled={pending} className="flex-1">
          {pending ? "Saving…" : "Save to portfolio"}
        </Button>
        <Button type="button" variant="ghost" onClick={() => setOpen(false)}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
