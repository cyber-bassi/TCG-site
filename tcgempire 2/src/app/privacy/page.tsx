import type { Metadata } from "next";

export const metadata: Metadata = { title: "Privacy Policy" };

export default function PrivacyPage() {
  return (
    <div className="container max-w-3xl py-14">
      <h1 className="text-4xl font-black tracking-tight text-navy-950 dark:text-white">Privacy Policy</h1>
      <p className="mt-2 text-sm text-slate-400">Last updated: July 2026</p>
      <div className="mt-8 space-y-8 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
        <section>
          <h2 className="mb-2 text-lg font-black text-navy-950 dark:text-white">1. What we collect</h2>
          <p>Account data (email, username), profile details you add (avatar, bio), your collection and wishlist entries, listings, orders, and standard technical logs (IP, browser). Payments are processed by Stripe; we never see or store full card numbers.</p>
        </section>
        <section>
          <h2 className="mb-2 text-lg font-black text-navy-950 dark:text-white">2. How we use it</h2>
          <p>To operate the marketplace and portfolio features, calculate collection values, process orders, prevent fraud, and send transactional email (confirmations, password resets, order updates). We do not sell your personal data.</p>
        </section>
        <section>
          <h2 className="mb-2 text-lg font-black text-navy-950 dark:text-white">3. Storage and processors</h2>
          <p>Data is stored with Supabase (database, authentication, file storage) and payments run through Stripe. Market pricing comes from third-party data providers and involves no personal data.</p>
        </section>
        <section>
          <h2 className="mb-2 text-lg font-black text-navy-950 dark:text-white">4. Cookies</h2>
          <p>We use essential cookies for authentication sessions and a local-storage entry for your theme and cart. No third-party advertising trackers.</p>
        </section>
        <section>
          <h2 className="mb-2 text-lg font-black text-navy-950 dark:text-white">5. Your rights</h2>
          <p>You can export or delete your account data at any time by contacting support@tcgempire.co. EU/EEA users have GDPR rights of access, rectification, erasure and portability; we respond within 30 days.</p>
        </section>
        <section>
          <h2 className="mb-2 text-lg font-black text-navy-950 dark:text-white">6. Contact</h2>
          <p>Data controller: TcgEmpire.co. Privacy questions: privacy@tcgempire.co.</p>
        </section>
      </div>
    </div>
  );
}
