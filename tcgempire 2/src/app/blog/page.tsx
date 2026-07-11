import type { Metadata } from "next";
import Image from "next/image";

export const metadata: Metadata = {
  title: "Community & Blog",
  description: "Collecting guides, market analysis and community stories from TcgEmpire.",
};

const POSTS = [
  {
    slug: "grading-101",
    title: "Grading 101: When is a card worth sending to PSA?",
    excerpt: "The math behind grading fees, turnaround times and expected value — and the three questions to ask before you submit anything.",
    image: "https://picsum.photos/seed/blog-grading/800/450",
    date: "July 2, 2026",
    tag: "Guides",
  },
  {
    slug: "soccer-cards-rising",
    title: "Why soccer cards are the fastest-growing corner of the hobby",
    excerpt: "From Messi rookies to Yamal Chrome, the global game is finally getting the collector market it deserves.",
    image: "https://picsum.photos/seed/blog-soccer/800/450",
    date: "June 24, 2026",
    tag: "Market",
  },
  {
    slug: "storing-collection",
    title: "Storage that protects value: sleeves, cases and climate",
    excerpt: "A practical setup for every budget — from penny sleeves to graded slab cabinets — and the mistakes that cost collectors real money.",
    image: "https://picsum.photos/seed/blog-storage/800/450",
    date: "June 12, 2026",
    tag: "Guides",
  },
  {
    slug: "evolving-skies-anatomy",
    title: "Anatomy of a modern chase set: Evolving Skies three years on",
    excerpt: "How one Pokémon set rewrote sealed-product economics, and what it predicts for the next big print run.",
    image: "https://picsum.photos/seed/blog-evs/800/450",
    date: "May 30, 2026",
    tag: "Analysis",
  },
  {
    slug: "portfolio-thinking",
    title: "Treat your binder like a portfolio (without losing the fun)",
    excerpt: "Position sizing, cost basis and exit plans — investor discipline that makes collecting calmer, not colder.",
    image: "https://picsum.photos/seed/blog-portfolio/800/450",
    date: "May 18, 2026",
    tag: "Strategy",
  },
  {
    slug: "spotting-fakes",
    title: "The collector's guide to spotting fakes in 2026",
    excerpt: "Light tests, print patterns and weight checks — plus the newest counterfeit tells on high-value vintage.",
    image: "https://picsum.photos/seed/blog-fakes/800/450",
    date: "May 5, 2026",
    tag: "Guides",
  },
];

export default function BlogPage() {
  return (
    <div className="container py-10">
      <h1 className="text-3xl font-black tracking-tight text-navy-950 dark:text-white">Community &amp; Blog</h1>
      <p className="mt-1 text-sm text-slate-500">Guides, market analysis and stories from the Empire.</p>

      <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {POSTS.map((post) => (
          <article
            key={post.slug}
            className="group flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition-shadow hover:shadow-lg dark:border-slate-800 dark:bg-slate-900"
          >
            <div className="relative aspect-video w-full overflow-hidden">
              <Image
                src={post.image} alt="" fill
                sizes="(max-width: 768px) 100vw, 33vw"
                className="object-cover transition-transform duration-300 group-hover:scale-105"
              />
            </div>
            <div className="flex flex-1 flex-col p-5">
              <p className="text-xs font-bold uppercase tracking-wide text-gold-600">{post.tag} · {post.date}</p>
              <h2 className="mt-2 text-lg font-black leading-snug text-navy-950 dark:text-white">{post.title}</h2>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-500 dark:text-slate-400">{post.excerpt}</p>
              <span className="mt-4 text-sm font-bold text-navy-700 dark:text-navy-300">Read more →</span>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
