import type { Metadata } from "next";

export const metadata: Metadata = { title: "Terms of Service" };

export default function TermsPage() {
  return (
    <div className="container max-w-3xl py-14">
      <h1 className="text-4xl font-black tracking-tight text-navy-950 dark:text-white">Terms of Service</h1>
      <p className="mt-2 text-sm text-slate-400">Last updated: July 2026</p>
      <div className="mt-8 space-y-8 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
        <section>
          <h2 className="mb-2 text-lg font-black text-navy-950 dark:text-white">1. The service</h2>
          <p>TcgEmpire.co (&quot;TcgEmpire&quot;, &quot;we&quot;) provides a marketplace and collection-management platform for trading cards. By creating an account or using the site you agree to these terms.</p>
        </section>
        <section>
          <h2 className="mb-2 text-lg font-black text-navy-950 dark:text-white">2. Accounts</h2>
          <p>You must provide accurate information and keep your credentials secure. You are responsible for all activity under your account. We may suspend accounts engaged in fraud, counterfeiting, or abuse.</p>
        </section>
        <section>
          <h2 className="mb-2 text-lg font-black text-navy-950 dark:text-white">3. Buying and selling</h2>
          <p>Sellers must accurately describe condition, printing and authenticity. Listing counterfeit items is prohibited and results in immediate account termination. Buyers pay via our payment processor (Stripe); TcgEmpire does not store card payment details. Sellers must ship within 3 business days of a paid order.</p>
        </section>
        <section>
          <h2 className="mb-2 text-lg font-black text-navy-950 dark:text-white">4. Fees</h2>
          <p>Current marketplace commission is displayed on the Sell page at listing time. Payment processing fees are set by Stripe and deducted from seller payouts.</p>
        </section>
        <section>
          <h2 className="mb-2 text-lg font-black text-navy-950 dark:text-white">5. Market data</h2>
          <p>Prices shown are estimates derived from third-party market data and do not constitute financial advice. Collectible values fluctuate; you buy and sell at your own risk.</p>
        </section>
        <section>
          <h2 className="mb-2 text-lg font-black text-navy-950 dark:text-white">6. Intellectual property</h2>
          <p>Card names, images and game trademarks belong to their respective owners (Wizards of the Coast, The Pokémon Company, Panini, Topps and others). TcgEmpire is not affiliated with or endorsed by these companies.</p>
        </section>
        <section>
          <h2 className="mb-2 text-lg font-black text-navy-950 dark:text-white">7. Liability</h2>
          <p>The service is provided &quot;as is&quot;. To the maximum extent permitted by law, TcgEmpire is not liable for indirect or consequential damages, or losses arising from market movements, shipping carriers, or user misconduct.</p>
        </section>
        <section>
          <h2 className="mb-2 text-lg font-black text-navy-950 dark:text-white">8. Changes</h2>
          <p>We may update these terms; material changes will be announced on the site. Continued use after changes constitutes acceptance. Questions: support@tcgempire.co.</p>
        </section>
      </div>
    </div>
  );
}
