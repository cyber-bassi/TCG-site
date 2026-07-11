import Link from "next/link";
import { SearchBar } from "@/components/search-bar";

const CATEGORIES = [
  { href: "/marketplace?game=mtg", label: "Magic: The Gathering", emoji: "🔮" },
  { href: "/marketplace?game=pokemon", label: "Pokémon TCG", emoji: "⚡" },
  { href: "/marketplace?game=soccer", label: "Soccer Cards", emoji: "⚽" },
  { href: "/marketplace?game=other", label: "Other TCGs", emoji: "🃏" },
];

export function Hero() {
  return (
    <section className="relative overflow-hidden bg-navy-950 text-white">
      <div
        className="pointer-events-none absolute inset-0 opacity-40"
        style={{
          background:
            "radial-gradient(ellipse 60% 50% at 50% -10%, rgba(201,162,39,.35), transparent), radial-gradient(ellipse 50% 40% at 85% 110%, rgba(16,185,129,.25), transparent)",
        }}
        aria-hidden
      />
      <div className="container relative flex flex-col items-center gap-8 py-20 text-center md:py-28">
        <span className="rounded-full border border-gold-500/40 bg-gold-500/10 px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-gold-400">
          Empire of Cards
        </span>
        <h1 className="max-w-3xl text-4xl font-black leading-tight tracking-tight md:text-6xl">
          Buy, Sell, Track &amp; Build Your Collection
        </h1>
        <p className="max-w-xl text-base text-navy-100/80 md:text-lg">
          Live market prices, a portfolio that tracks your collection&apos;s value, and a
          marketplace built for collectors — all in one place.
        </p>
        <SearchBar large className="max-w-2xl" />
        <div className="flex flex-wrap items-center justify-center gap-3">
          {CATEGORIES.map((c) => (
            <Link
              key={c.href}
              href={c.href}
              className="rounded-full border border-white/15 bg-white/5 px-5 py-2.5 text-sm font-semibold backdrop-blur transition-colors hover:border-gold-500/60 hover:bg-white/10"
            >
              <span className="mr-1.5">{c.emoji}</span>
              {c.label}
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
