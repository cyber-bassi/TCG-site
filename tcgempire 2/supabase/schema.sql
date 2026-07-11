-- ============================================================
-- TcgEmpire.co — Supabase schema
-- Run this in Supabase Dashboard → SQL Editor → New query → Run
-- ============================================================

-- ---------- PROFILES ----------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text unique not null,
  avatar_url text,
  bio text default '',
  created_at timestamptz default now()
);

alter table public.profiles enable row level security;
create policy "Profiles are viewable by everyone" on public.profiles for select using (true);
create policy "Users can update own profile" on public.profiles for update using (auth.uid() = id);
create policy "Users can insert own profile" on public.profiles for insert with check (auth.uid() = id);

-- Auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, username)
  values (new.id, coalesce(new.raw_user_meta_data->>'username', split_part(new.email, '@', 1) || '_' || substr(new.id::text, 1, 4)));
  return new;
end;
$$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ---------- CARD CATALOG ----------
create table if not exists public.cards (
  id text primary key,
  name text not null,
  game text not null check (game in ('mtg','pokemon','soccer','other')),
  set_name text not null,
  set_code text,
  number text,
  rarity text,
  image_url text,
  description text default '',
  market_price numeric(10,2) not null default 0,
  low_price numeric(10,2) not null default 0,
  high_price numeric(10,2) not null default 0,
  foil boolean default false,
  tcgplayer_id text,
  justtcg_card_id text,
  price_change_7d numeric(6,2) default 0,
  popularity int default 0,
  created_at timestamptz default now()
);

alter table public.cards enable row level security;
create policy "Cards are viewable by everyone" on public.cards for select using (true);

-- ---------- LISTINGS (user-sold cards) ----------
create table if not exists public.listings (
  id uuid primary key default gen_random_uuid(),
  seller_id uuid not null references public.profiles(id) on delete cascade,
  card_id text references public.cards(id),
  title text not null,
  description text default '',
  price numeric(10,2) not null check (price > 0),
  condition text not null default 'Near Mint',
  printing text default 'Normal',
  quantity int not null default 1 check (quantity > 0),
  image_url text,
  status text not null default 'active' check (status in ('active','sold','cancelled')),
  created_at timestamptz default now()
);

alter table public.listings enable row level security;
create policy "Active listings viewable by everyone" on public.listings for select using (true);
create policy "Users can create own listings" on public.listings for insert with check (auth.uid() = seller_id);
create policy "Users can update own listings" on public.listings for update using (auth.uid() = seller_id);
create policy "Users can delete own listings" on public.listings for delete using (auth.uid() = seller_id);

-- ---------- COLLECTION / PORTFOLIO ----------
create table if not exists public.collection_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  card_id text not null references public.cards(id),
  quantity int not null default 1 check (quantity > 0),
  condition text not null default 'Near Mint',
  purchase_price numeric(10,2) default 0,
  notes text default '',
  added_at timestamptz default now()
);

alter table public.collection_items enable row level security;
create policy "Users manage own collection" on public.collection_items for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create table if not exists public.portfolio_snapshots (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  total_value numeric(12,2) not null,
  snapshot_date date not null default current_date,
  unique (user_id, snapshot_date)
);

alter table public.portfolio_snapshots enable row level security;
create policy "Users manage own snapshots" on public.portfolio_snapshots for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- ---------- WISHLIST ----------
create table if not exists public.wishlist_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  card_id text not null references public.cards(id),
  target_price numeric(10,2),
  created_at timestamptz default now(),
  unique (user_id, card_id)
);

alter table public.wishlist_items enable row level security;
create policy "Users manage own wishlist" on public.wishlist_items for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- ---------- ORDERS ----------
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  buyer_id uuid not null references public.profiles(id) on delete cascade,
  status text not null default 'pending' check (status in ('pending','paid','shipped','completed','cancelled')),
  total numeric(12,2) not null,
  stripe_session_id text,
  created_at timestamptz default now()
);

alter table public.orders enable row level security;
create policy "Buyers see own orders" on public.orders for select using (auth.uid() = buyer_id);
create policy "Buyers create own orders" on public.orders for insert with check (auth.uid() = buyer_id);

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  card_id text references public.cards(id),
  listing_id uuid references public.listings(id),
  seller_id uuid references public.profiles(id),
  title text not null,
  unit_price numeric(10,2) not null,
  quantity int not null default 1
);

alter table public.order_items enable row level security;
create policy "Order items visible to buyer or seller" on public.order_items for select
  using (auth.uid() = seller_id or auth.uid() in (select buyer_id from public.orders where id = order_id));
create policy "Buyers insert own order items" on public.order_items for insert
  with check (auth.uid() in (select buyer_id from public.orders where id = order_id));

-- ---------- STORAGE (listing images) ----------
insert into storage.buckets (id, name, public) values ('listing-images', 'listing-images', true)
on conflict (id) do nothing;
create policy "Anyone can view listing images" on storage.objects for select using (bucket_id = 'listing-images');
create policy "Authenticated users upload listing images" on storage.objects for insert
  with check (bucket_id = 'listing-images' and auth.role() = 'authenticated');

insert into storage.buckets (id, name, public) values ('avatars', 'avatars', true)
on conflict (id) do nothing;
create policy "Anyone can view avatars" on storage.objects for select using (bucket_id = 'avatars');
create policy "Users upload own avatar" on storage.objects for insert
  with check (bucket_id = 'avatars' and auth.role() = 'authenticated');

-- ---------- INDEXES ----------
create index if not exists idx_cards_game on public.cards(game);
create index if not exists idx_cards_name on public.cards using gin (to_tsvector('simple', name));
create index if not exists idx_listings_status on public.listings(status);
create index if not exists idx_collection_user on public.collection_items(user_id);

-- ---------- SEED CATALOG ----------
-- Mirrors src/lib/data.ts so the site works identically with or without DB
insert into public.cards (id, name, game, set_name, set_code, number, rarity, image_url, description, market_price, low_price, high_price, foil, tcgplayer_id, price_change_7d, popularity) values
('mtg-black-lotus','Black Lotus','mtg','Alpha','LEA','232','Rare','https://api.scryfall.com/cards/named?format=image&exact=Black+Lotus','{T}, Sacrifice Black Lotus: Add three mana of any one color. The most iconic card in Magic history.',28500.00,21000.00,45000.00,false,'1369',2.40,100),
('mtg-ragavan','Ragavan, Nimble Pilferer','mtg','Modern Horizons 2','MH2','138','Mythic','https://api.scryfall.com/cards/named?format=image&exact=Ragavan%2C+Nimble+Pilferer','Legendary Creature — Monkey Pirate. Modern staple with dash.',64.50,55.00,80.00,false,'240037',-1.80,96),
('mtg-force-of-will','Force of Will','mtg','Alliances','ALL','28','Uncommon','https://api.scryfall.com/cards/named?format=image&exact=Force+of+Will','The definitive free counterspell. Legacy powerhouse.',92.00,78.00,120.00,false,'3663',0.60,90),
('mtg-sheoldred','Sheoldred, the Apocalypse','mtg','Dominaria United','DMU','107','Mythic','https://api.scryfall.com/cards/named?format=image&exact=Sheoldred%2C+the+Apocalypse','Legendary Creature — Phyrexian Praetor. Standard-warping threat.',68.00,58.00,85.00,false,'283121',3.10,94),
('mtg-orcish-bowmasters','Orcish Bowmasters','mtg','The Lord of the Rings: Tales of Middle-earth','LTR','103','Rare','https://api.scryfall.com/cards/named?format=image&exact=Orcish+Bowmasters','Flash creature that punishes card draw. Eternal-format staple.',32.00,26.00,42.00,false,'497622',-4.20,88),
('mtg-the-one-ring','The One Ring','mtg','The Lord of the Rings: Tales of Middle-earth','LTR','246','Mythic','https://api.scryfall.com/cards/named?format=image&exact=The+One+Ring','Legendary Artifact. Indestructible card advantage engine.',58.00,48.00,75.00,false,'495976',1.20,97),
('mtg-fable-mirror-breaker','Fable of the Mirror-Breaker','mtg','Kamigawa: Neon Dynasty','NEO','141','Rare','https://api.scryfall.com/cards/named?format=image&exact=Fable+of+the+Mirror-Breaker','Enchantment Saga that creates a treasure-making Goblin.',14.50,11.00,20.00,false,'264505',-0.90,82),
('mtg-wrenn-and-six','Wrenn and Six','mtg','Modern Horizons','MH1','217','Mythic','https://api.scryfall.com/cards/named?format=image&exact=Wrenn+and+Six','Two-mana planeswalker. Modern and Legacy all-star.',52.00,44.00,68.00,false,'192602',0.30,85),
('pkm-charizard-base','Charizard (Base Set)','pokemon','Base Set','BS','4/102','Holo Rare','https://images.pokemontcg.io/base1/4_hires.png','The most famous Pokémon card ever printed. 1999 Base Set holographic.',425.00,280.00,900.00,true,'42360',5.60,100),
('pkm-pikachu-illustrator-style','Pikachu (Base Set)','pokemon','Base Set','BS','58/102','Common','https://images.pokemontcg.io/base1/58_hires.png','Everyone''s first partner. Red-cheek Base Set printing.',18.00,10.00,35.00,false,'42382',1.10,92),
('pkm-blastoise-base','Blastoise (Base Set)','pokemon','Base Set','BS','2/102','Holo Rare','https://images.pokemontcg.io/base1/2_hires.png','Base Set holo. Rain Dance engine of early competitive play.',210.00,150.00,380.00,true,'42358',2.20,89),
('pkm-venusaur-base','Venusaur (Base Set)','pokemon','Base Set','BS','15/102','Holo Rare','https://images.pokemontcg.io/base1/15_hires.png','Base Set holo completing the original starter trio.',165.00,110.00,290.00,true,'42371',0.80,84),
('pkm-umbreon-vmax','Umbreon VMAX (Alt Art)','pokemon','Evolving Skies','EVS','215/203','Secret Rare','https://images.pokemontcg.io/swsh7/215_hires.png','"Moonbreon" — the modern era''s most chased alternate art.',1350.00,1100.00,1700.00,true,'246712',7.90,99),
('pkm-rayquaza-vmax','Rayquaza VMAX (Alt Art)','pokemon','Evolving Skies','EVS','218/203','Secret Rare','https://images.pokemontcg.io/swsh7/218_hires.png','Evolving Skies alternate art chase card.',595.00,480.00,750.00,true,'246715',4.30,95),
('pkm-charizard-upc','Charizard V (Alt Art)','pokemon','Brilliant Stars','BRS','154/172','Ultra Rare','https://images.pokemontcg.io/swsh9/154_hires.png','Fan-favorite alternate art Charizard V.',185.00,150.00,240.00,true,'263699',3.40,93),
('pkm-lugia-neo','Lugia (Neo Genesis)','pokemon','Neo Genesis','NG','9/111','Holo Rare','https://images.pokemontcg.io/neo1/9_hires.png','Neo Genesis holo. A vintage WOTC-era grail.',380.00,260.00,650.00,true,'42931',1.70,87),
('soc-messi-rookie','Lionel Messi 2004 Panini Mega Cracks RC #71','soccer','Panini Mega Cracks','PMC','71','Rookie','https://picsum.photos/seed/messi-rc-71/488/680','The definitive Messi rookie card. Blue-chip soccer asset.',1850.00,1400.00,2600.00,false,null,6.10,98),
('soc-ronaldo-rookie','Cristiano Ronaldo 2003 Panini Sports Mega Craques RC','soccer','Panini Mega Craques','PMQ','137','Rookie','https://picsum.photos/seed/cr7-rc-137/488/680','CR7''s recognized rookie card from his Sporting CP days.',1620.00,1250.00,2300.00,false,null,4.80,96),
('soc-mbappe-prizm','Kylian Mbappé 2018 Panini Prizm World Cup #80','soccer','Panini Prizm World Cup','PWC','80','Base','https://picsum.photos/seed/mbappe-prizm/488/680','Mbappé''s World Cup Prizm — the modern soccer standard.',95.00,70.00,140.00,false,null,-2.10,90),
('soc-haaland-topps','Erling Haaland 2019 Topps Chrome UCL #74','soccer','Topps Chrome UCL','TCU','74','Base','https://picsum.photos/seed/haaland-ucl/488/680','Haaland''s key Champions League Chrome card.',88.00,62.00,130.00,false,null,1.90,86),
('soc-bellingham-topps','Jude Bellingham 2020 Topps Chrome UCL #33','soccer','Topps Chrome UCL','TCU','33','Base','https://picsum.photos/seed/bellingham-ucl/488/680','Bellingham Chrome — rising with every Madrid performance.',72.00,55.00,105.00,false,null,8.40,91),
('soc-yamal-topps','Lamine Yamal 2023 Topps Chrome UCC #201','soccer','Topps Chrome UCC','UCC','201','Rookie','https://picsum.photos/seed/yamal-ucc/488/680','The hottest young rookie card in the soccer hobby.',145.00,95.00,220.00,false,null,12.60,97),
('oth-op-luffy-alt','Monkey D. Luffy (Alt Art)','other','One Piece: Romance Dawn','OP01','OP01-003','Secret Rare','https://picsum.photos/seed/op-luffy-alt/488/680','One Piece TCG leader alternate art. Set OP-01.',310.00,240.00,420.00,true,null,3.70,88),
('oth-lorcana-elsa','Elsa, Spirit of Winter (Enchanted)','other','Lorcana: The First Chapter','TFC','207/204','Enchanted','https://picsum.photos/seed/lorcana-elsa/488/680','Disney Lorcana enchanted rare — First Chapter chase card.',520.00,410.00,700.00,true,null,-1.40,85)
on conflict (id) do nothing;
