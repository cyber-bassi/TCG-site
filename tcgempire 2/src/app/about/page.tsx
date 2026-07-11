import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "About Us" };

export default function AboutPage() {
  return (
    <div className="container max-w-3xl py-14">
      <h1 className="text-4xl font-black tracking-tight text-navy-950 dark:text-white">About TcgEmpire</h1>
      <div className="prose-slate mt-8 space-y-5 leading-relaxed text-slate-600 dark:text-slate-300">
        <p>
          TcgEmpire was built on a simple frustration: collectors deserved better tools. Marketplaces
          treated cards like commodities. Price trackers ignored the games we actually play. Nothing
          connected the joy of collecting with the discipline of managing real value.
        </p>
        <p>
          So we built the Empire — one platform where you can buy and sell singles across Magic: The
          Gathering, Pokémon, soccer cards and every major TCG, track your entire collection&apos;s value
          in real time, and make smarter decisions with live market data on every card page.
        </p>
        <p>
          We&apos;re collectors first. That means honest market prices, zero listing games, and a design
          that gets out of your way. Whether you&apos;re protecting a Base Set Charizard or hunting your
          first Messi rookie, TcgEmpire is where your collection becomes an empire.
        </p>
      </div>
      <div className="mt-10 flex gap-3">
        <Link href="/register"><Button size="lg" variant="gold">Join free</Button></Link>
        <Link href="/marketplace"><Button size="lg" variant="outline">Browse the marketplace</Button></Link>
      </div>
    </div>
  );
}
