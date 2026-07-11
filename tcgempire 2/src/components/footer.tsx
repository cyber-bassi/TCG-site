import Link from "next/link";
import { Logo } from "@/components/logo";

const COLUMNS = [
  {
    title: "Marketplace",
    links: [
      { href: "/marketplace?game=mtg", label: "Magic: The Gathering" },
      { href: "/marketplace?game=pokemon", label: "Pokémon TCG" },
      { href: "/marketplace?game=soccer", label: "Soccer Cards" },
      { href: "/marketplace?game=other", label: "Other TCGs" },
    ],
  },
  {
    title: "Tools",
    links: [
      { href: "/portfolio", label: "Collection Tracker" },
      { href: "/trends", label: "Market Trends" },
      { href: "/sell", label: "Sell Your Cards" },
      { href: "/wishlist", label: "Wishlist" },
    ],
  },
  {
    title: "Company",
    links: [
      { href: "/about", label: "About Us" },
      { href: "/blog", label: "Community & Blog" },
      { href: "/contact", label: "Contact" },
    ],
  },
  {
    title: "Legal",
    links: [
      { href: "/terms", label: "Terms of Service" },
      { href: "/privacy", label: "Privacy Policy" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-950">
      <div className="container grid gap-10 py-14 md:grid-cols-[1.5fr_repeat(4,1fr)]">
        <div className="space-y-3">
          <Logo />
          <p className="max-w-xs text-sm text-slate-500 dark:text-slate-400">
            Empire of Cards — Buy, Sell, Track &amp; Build Your Collection.
          </p>
        </div>
        {COLUMNS.map((col) => (
          <div key={col.title}>
            <h3 className="mb-3 text-sm font-bold uppercase tracking-wide text-navy-900 dark:text-white">
              {col.title}
            </h3>
            <ul className="space-y-2">
              {col.links.map((l) => (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    className="text-sm text-slate-500 hover:text-navy-900 dark:text-slate-400 dark:hover:text-white"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-slate-200 py-5 dark:border-slate-800">
        <p className="container text-xs text-slate-400">
          © {new Date().getFullYear()} TcgEmpire.co · All rights reserved. Market data provided by JustTCG.
        </p>
      </div>
    </footer>
  );
}
