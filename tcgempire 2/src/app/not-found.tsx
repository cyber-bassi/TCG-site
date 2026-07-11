import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="container flex min-h-[60vh] flex-col items-center justify-center gap-4 text-center">
      <p className="text-7xl font-black text-gold-500">404</p>
      <h1 className="text-2xl font-black">This card isn&apos;t in the binder.</h1>
      <p className="max-w-sm text-sm text-slate-500">The page you&apos;re looking for was traded away, or never existed.</p>
      <Link href="/"><Button variant="gold">Back to the Empire</Button></Link>
    </div>
  );
}
