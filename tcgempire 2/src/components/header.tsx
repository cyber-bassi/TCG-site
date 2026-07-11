import Link from "next/link";
import { getUser } from "@/lib/supabase/server";
import { Logo } from "@/components/logo";
import { SearchBar } from "@/components/search-bar";
import { ThemeToggle } from "@/components/theme-toggle";
import { CartButton } from "@/components/cart-button";
import { UserMenu } from "@/components/user-menu";

const NAV = [
  { href: "/marketplace", label: "Marketplace" },
  { href: "/trends", label: "Market Trends" },
  { href: "/portfolio", label: "Portfolio" },
  { href: "/sell", label: "Sell" },
  { href: "/blog", label: "Community" },
];

export async function Header() {
  const user = await getUser();

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/90 backdrop-blur dark:border-slate-800 dark:bg-slate-950/90">
      <div className="container flex h-16 items-center gap-4">
        <Logo />
        <nav className="hidden items-center gap-1 lg:flex" aria-label="Main">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="rounded-lg px-3 py-2 text-sm font-semibold text-slate-600 transition-colors hover:bg-slate-100 hover:text-navy-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="ml-auto hidden max-w-xs flex-1 md:block">
          <SearchBar />
        </div>
        <div className="ml-auto flex items-center gap-1 md:ml-0">
          <ThemeToggle />
          <CartButton />
          <UserMenu email={user?.email ?? null} />
        </div>
      </div>
      {/* Mobile nav */}
      <div className="container flex gap-1 overflow-x-auto pb-2 lg:hidden">
        {NAV.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="whitespace-nowrap rounded-full border border-slate-200 px-3 py-1 text-xs font-semibold text-slate-600 dark:border-slate-700 dark:text-slate-300"
          >
            {item.label}
          </Link>
        ))}
      </div>
    </header>
  );
}
