// Shared domain types used across server and client.

export type Game = "mtg" | "pokemon" | "soccer" | "other";

export const GAME_LABELS: Record<Game, string> = {
  mtg: "Magic: The Gathering",
  pokemon: "Pokémon TCG",
  soccer: "Soccer Cards",
  other: "Other TCGs",
};

export const CONDITIONS = [
  "Raw",
  "Near Mint",
  "Lightly Played",
  "Moderately Played",
  "Heavily Played",
  "Damaged",
  "Graded PSA 10",
  "Graded PSA 9",
  "Graded BGS 9.5",
  "Graded CGC 9",
] as const;
export type Condition = (typeof CONDITIONS)[number];

export interface CardProduct {
  id: string;
  name: string;
  game: Game;
  set_name: string;
  set_code: string | null;
  number: string | null;
  rarity: string | null;
  image_url: string;
  description: string;
  market_price: number;
  low_price: number;
  high_price: number;
  foil: boolean;
  tcgplayer_id: string | null;
  price_change_7d: number;
  popularity: number;
}

export interface Listing {
  id: string;
  seller_id: string;
  card_id: string | null;
  title: string;
  description: string;
  price: number;
  condition: string;
  printing: string;
  quantity: number;
  image_url: string | null;
  status: "active" | "sold" | "cancelled";
  created_at: string;
  profiles?: { username: string } | null;
}

export interface CollectionItem {
  id: string;
  user_id: string;
  card_id: string;
  quantity: number;
  condition: string;
  purchase_price: number;
  notes: string;
  added_at: string;
  cards?: CardProduct;
}

export interface WishlistItem {
  id: string;
  user_id: string;
  card_id: string;
  target_price: number | null;
  created_at: string;
  cards?: CardProduct;
}

export interface Order {
  id: string;
  buyer_id: string;
  status: "pending" | "paid" | "shipped" | "completed" | "cancelled";
  total: number;
  stripe_session_id: string | null;
  created_at: string;
  order_items?: OrderItem[];
}

export interface OrderItem {
  id: string;
  order_id: string;
  card_id: string | null;
  listing_id: string | null;
  seller_id: string | null;
  title: string;
  unit_price: number;
  quantity: number;
}

export interface CartItem {
  id: string; // card id or listing id
  kind: "card" | "listing";
  title: string;
  price: number;
  image_url: string;
  quantity: number;
  sellerId?: string;
}
