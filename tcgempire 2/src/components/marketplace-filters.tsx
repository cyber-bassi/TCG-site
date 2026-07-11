"use client";

import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { Select } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { GAME_LABELS } from "@/lib/types";

const RARITIES = ["Common","Uncommon","Rare","Mythic","Holo Rare","Ultra Rare","Secret Rare","Enchanted","Rookie","Base","Promo"];

export function MarketplaceFilters() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();

  function setParam(key: string, value: string) {
    const next = new URLSearchParams(params.toString());
    if (value && value !== "all" && value !== "any") next.set(key, value);
    else next.delete(key);
    next.delete("page"); // reset pagination on any filter change
    router.push(`${pathname}?${next.toString()}`);
  }

  return (
    <aside className="space-y-5">
      <div className="space-y-1.5">
        <Label htmlFor="f-game">Game</Label>
        <Select id="f-game" value={params.get("game") ?? "all"} onChange={(e) => setParam("game", e.target.value)}>
          <option value="all">All games</option>
          {Object.entries(GAME_LABELS).map(([k, v]) => (
            <option key={k} value={k}>{v}</option>
          ))}
        </Select>
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="f-rarity">Rarity</Label>
        <Select id="f-rarity" value={params.get("rarity") ?? ""} onChange={(e) => setParam("rarity", e.target.value)}>
          <option value="">Any rarity</option>
          {RARITIES.map((r) => (
            <option key={r} value={r}>{r}</option>
          ))}
        </Select>
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="f-foil">Finish</Label>
        <Select id="f-foil" value={params.get("foil") ?? "any"} onChange={(e) => setParam("foil", e.target.value)}>
          <option value="any">Any finish</option>
          <option value="foil">Foil / Holo only</option>
          <option value="nonfoil">Non-foil only</option>
        </Select>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label htmlFor="f-min">Min $</Label>
          <Input
            id="f-min" type="number" min={0} placeholder="0"
            defaultValue={params.get("min") ?? ""}
            onBlur={(e) => setParam("min", e.target.value)}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="f-max">Max $</Label>
          <Input
            id="f-max" type="number" min={0} placeholder="∞"
            defaultValue={params.get("max") ?? ""}
            onBlur={(e) => setParam("max", e.target.value)}
          />
        </div>
      </div>
      <Button variant="outline" className="w-full" onClick={() => router.push(pathname)}>
        Clear filters
      </Button>
    </aside>
  );
}
