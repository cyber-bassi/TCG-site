// JustTCG live pricing integration (https://justtcg.com/docs).
// Server-only: the API key is read from JUSTTCG_API_KEY and never
// shipped to the browser. Used to enrich card detail pages with live
// market prices and 7-day price history when a tcgplayer_id exists.

const BASE_URL = "https://api.justtcg.com/v1";

export interface JustTcgVariant {
  id: string;
  condition: string;
  printing: string;
  price: number;
  priceChange7d: number | null;
  avgPrice: number | null;
  minPrice7d: number | null;
  maxPrice7d: number | null;
  priceHistory: { p: number; t: number }[] | null;
}

export interface JustTcgCard {
  id: string;
  name: string;
  set_name: string;
  rarity: string;
  variants: JustTcgVariant[];
}

export function isJustTcgConfigured() {
  return Boolean(process.env.JUSTTCG_API_KEY);
}

/**
 * Live price lookup by TCGplayer product ID.
 * Returns null on any failure (missing key, rate limit, network) so
 * callers can gracefully fall back to catalog prices.
 */
export async function getLivePrices(tcgplayerId: string): Promise<JustTcgCard | null> {
  if (!isJustTcgConfigured()) return null;
  try {
    const url = new URL(`${BASE_URL}/cards`);
    url.searchParams.set("tcgplayerId", tcgplayerId);
    const res = await fetch(url.toString(), {
      headers: { "X-API-Key": process.env.JUSTTCG_API_KEY! },
      // Cache live prices for 1 hour to stay well within plan limits.
      next: { revalidate: 3600 },
    });
    if (!res.ok) return null;
    const json = await res.json();
    return (json.data?.[0] as JustTcgCard) ?? null;
  } catch {
    return null;
  }
}
