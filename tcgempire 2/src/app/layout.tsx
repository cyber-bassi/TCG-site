import type { Metadata } from "next";
import "./globals.css";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://tcgempire.co";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "TcgEmpire.co — Empire of Cards",
    template: "%s | TcgEmpire.co",
  },
  description:
    "Empire of Cards — Buy, Sell, Track & Build Your Collection. The modern marketplace for Magic: The Gathering, Pokémon TCG, soccer cards and more.",
  keywords: ["TCG marketplace", "Magic the Gathering", "Pokemon cards", "soccer cards", "card collection tracker", "card prices"],
  openGraph: {
    type: "website",
    url: siteUrl,
    siteName: "TcgEmpire.co",
    title: "TcgEmpire.co — Empire of Cards",
    description: "Buy, Sell, Track & Build Your Collection.",
  },
  twitter: {
    card: "summary_large_image",
    title: "TcgEmpire.co — Empire of Cards",
    description: "Buy, Sell, Track & Build Your Collection.",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* Apply persisted theme before paint to avoid flash */}
        <script
          dangerouslySetInnerHTML={{
            __html: `try{if(localStorage.getItem('tcgempire-theme')==='dark')document.documentElement.classList.add('dark')}catch(e){}`,
          }}
        />
      </head>
      <body className="flex min-h-screen flex-col">
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
