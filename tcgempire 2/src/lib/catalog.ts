// Catalog data layer.
// Reads from Supabase when configured; falls back to the in-memory
// demo catalog so the site is fully browsable before any setup.

import { DEMO_CARDS } from "./data";
import type { CardProduct, Game } from "./types";
import { createClient, isSupabaseConfigured } from "./supabase/server";

export interface CatalogQuery {
  q?: string;
  game?: Game | "all";
  rarity?: string;
  foil?: "any" | "foil" | "nonfoil";
  minPrice?: number;
  maxPrice?: number;
  sort?: "popular" | "price-asc" | "price-desc" | "newest" | "movers";
  page?: number;
  pageSize?: number;
}

export interface CatalogResult {
  cards: CardProduct[];
  total: number;
  page: number;
  pageSize: number;
}

function applyQuery(cards: CardProduct[], query: CatalogQuery): CatalogResult {
  let out = [...cards];
  const q = query.q?.trim().toLowerCase();
  if (q) {
    out = out.filter((c) =>
      [c.name, c.set_name, c.rarity ?? "", c.number ?? ""].join(" ").toLowerCase().includes(q)
    );
  }
  if (query.game && query.game !== "all") out = out.filter((c) => c.game === query.game);
  if (query.rarity) out = out.filter((c) => c.rarity === query.rarity);
  if (query.foil === "foil") out = out.filter((c) => c.foil);
  if (query.foil === "nonfoil") out = out.filter((c) => !c.foil);
  if (query.minPrice != null) out = out.filter((c) => c.market_price >= query.minPrice!);
  if (query.maxPrice != null) out = out.filter((c) => c.market_price <= query.maxPrice!);

  switch (query.sort) {
    case "price-asc": out.sort((a, b) => a.market_price - b.market_price); break;
    case "price-desc": out.sort((a, b) => b.market_price - a.market_price); break;
    case "movers": out.sort((a, b) => b.price_change_7d - a.price_change_7d); break;
    case "newest": out.reverse(); break;
    default: out.sort((a, b) => b.popularity - a.popularity);
  }

  const pageSize = query.pageSize ?? 12;
  const page = Math.max(1, query.page ?? 1);
  const total = out.length;
  return { cards: out.slice((page - 1) * pageSize, page * pageSize), total, page, pageSize };
}

export async function searchCatalog(query: CatalogQuery): Promise<CatalogResult> {
  if (isSupabaseConfigured()) {
    try {
      const supabase = await createClient();
      const { data, error } = await supabase.from("cards").select("*");
      if (!error && data && data.length > 0) {
        return applyQuery(data as CardProduct[], query);
      }
    } catch {
      // fall through to demo catalog
    }
  }
  return applyQuery(DEMO_CARDS, query);
}

export async function getCard(id: string): Promise<CardProduct | null> {
  if (isSupabaseConfigured()) {
    try {
      const supabase = await createClient();
      const { data } = await supabase.from("cards").select("*").eq("id", id).single();
      if (data) return data as CardProduct;
    } catch {
      // fall through
    }
  }
  return DEMO_CARDS.find((c) => c.id === id) ?? null;
}

export async function getCardsByIds(ids: string[]): Promise<CardProduct[]> {
  if (ids.length === 0) return [];
  if (isSupabaseConfigured()) {
    try {
      const supabase = await createClient();
      const { data } = await supabase.from("cards").select("*").in("id", ids);
      if (data && data.length > 0) return data as CardProduct[];
    } catch {
      // fall through
    }
  }
  return DEMO_CARDS.filter((c) => ids.includes(c.id));
}

export async function getTrending(limit = 8): Promise<CardProduct[]> {
  const { cards } = await searchCatalog({ sort: "popular", pageSize: limit });
  return cards;
}

export async function getPriceDrops(limit = 4): Promise<CardProduct[]> {
  const { cards } = await searchCatalog({ pageSize: 100 });
  return cards
    .filter((c) => c.price_change_7d < 0)
    .sort((a, b) => a.price_change_7d - b.price_change_7d)
    .slice(0, limit);
}

export async function getTopMovers(limit = 6): Promise<CardProduct[]> {
  const { cards } = await searchCatalog({ sort: "movers", pageSize: limit });
  return cards;
}
