import type { Metadata } from "next";
import { Mail, MessageSquare, ShieldQuestion } from "lucide-react";

export const metadata: Metadata = { title: "Contact" };

const CHANNELS = [
  { icon: Mail, title: "General & support", detail: "support@tcgempire.co", note: "We answer within one business day." },
  { icon: MessageSquare, title: "Selling & partnerships", detail: "sellers@tcgempire.co", note: "Bulk sellers, LGS partnerships and consignment." },
  { icon: ShieldQuestion, title: "Trust & safety", detail: "safety@tcgempire.co", note: "Report counterfeit listings or account issues." },
];

export default function ContactPage() {
  return (
    <div className="container max-w-3xl py-14">
      <h1 className="text-4xl font-black tracking-tight text-navy-950 dark:text-white">Contact</h1>
      <p className="mt-2 text-slate-500">Real people, collector-fast replies.</p>
      <div className="mt-10 grid gap-5">
        {CHANNELS.map((c) => (
          <div key={c.title} className="flex items-start gap-4 rounded-xl border border-slate-200 p-6 dark:border-slate-800">
            <c.icon className="mt-1 h-6 w-6 text-gold-500" />
            <div>
              <h2 className="font-black">{c.title}</h2>
              <a href={`mailto:${c.detail}`} className="text-sm font-bold text-navy-700 hover:underline dark:text-navy-300">{c.detail}</a>
              <p className="mt-1 text-sm text-slate-500">{c.note}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
