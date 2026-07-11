// Server-side proxy for JustTCG live prices, keyed by TCGplayer ID.
// Keeps the API key on the server. Example: /api/prices?tcgplayerId=42360

import { NextResponse } from "next/server";
import { getLivePrices, isJustTcgConfigured } from "@/lib/justtcg";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const tcgplayerId = searchParams.get("tcgplayerId");
  if (!tcgplayerId) {
    return NextResponse.json({ error: "tcgplayerId is required" }, { status: 400 });
  }
  if (!isJustTcgConfigured()) {
    return NextResponse.json({ error: "JUSTTCG_API_KEY not configured" }, { status: 501 });
  }
  const card = await getLivePrices(tcgplayerId);
  if (!card) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ data: card });
}
