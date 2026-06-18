import type { Metadata } from "next";
import { Nav } from "@/components/landing/Nav";
import { Footer } from "@/components/landing/Footer";

export const metadata: Metadata = {
  title: "Privacy — Taskwise",
  description:
    "How Taskwise handles your data. What we collect, where it lives, and your rights.",
  openGraph: {
    title: "Privacy — Taskwise",
    description:
      "How Taskwise handles your data. What we collect, where it lives, and your rights.",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Privacy — Taskwise",
    description:
      "How Taskwise handles your data. What we collect, where it lives, and your rights.",
  },
};

export default function PrivacyPage() {
  return (
    <>
      <Nav />
      <main
        id="main"
        className="bg-background text-[color:var(--design-ink)]"
      >
        <section className="mx-auto max-w-[var(--design-container)] px-6 py-[var(--design-section-y)]">
          <div className="space-y-12">
            <header className="space-y-3">
              <h1 className="font-display text-[2.75rem] font-bold leading-tight tracking-tight text-[color:var(--design-ink)]">
                Privacy
              </h1>
              <p className="font-mono text-xs uppercase tracking-[0.18em] text-[color:var(--design-muted)]">
                Last updated · 2026
              </p>
              <p className="max-w-2xl font-body text-base leading-relaxed text-[color:var(--design-muted)]">
                A calm, honest account of how Taskwise handles your data. No
                third-party trackers, no analytics, no surprises.
              </p>
            </header>

            <div className="space-y-10">
              <Section title="What we collect">
                <p>
                  Taskwise stores only what&rsquo;s required to operate your
                  account: your email address, a hashed password, and the
                  entries you create. We don&rsquo;t run third-party analytics
                  in the browser and we don&rsquo;t sell data.
                </p>
              </Section>

              <Section title="Where it lives">
                <p>
                  Account data sits in a managed Turso (libSQL) database; the
                  app runs on Vercel. Backups are retained for 30 days. Stock
                  imagery on the marketing site is sourced from Pexels and
                  served from this domain.
                </p>
              </Section>

              <Section title="Your rights">
                <p>
                  Email{" "}
                  <a
                    href="mailto:hello@taskwise.app"
                    className="text-[color:var(--design-tertiary)] underline-offset-4 transition-colors hover:underline"
                  >
                    hello@taskwise.app
                  </a>{" "}
                  to export your data or delete your account. We&rsquo;ll act
                  within 14 days.
                </p>
              </Section>

              <Section title="Cookies">
                <p>
                  A single session cookie is used to keep you signed in. No
                  tracking cookies, no third-party trackers.
                </p>
              </Section>

              <Section title="Changes">
                <p>
                  If the policy changes materially, we&rsquo;ll surface a
                  notice in the app before the new policy takes effect.
                </p>
              </Section>
            </div>

            <footer className="border-t border-[color:var(--design-rule)] pt-6">
              <p className="font-mono text-xs uppercase tracking-[0.18em] text-[color:var(--design-muted)]">
                Questions? Write to{" "}
                <a
                  href="mailto:hello@taskwise.app"
                  className="text-[color:var(--design-ink)] underline-offset-4 hover:underline"
                >
                  hello@taskwise.app
                </a>
              </p>
            </footer>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <article className="rounded-[var(--radius)] border border-[color:var(--design-rule)] bg-[color:var(--design-paper)] p-6 md:p-8">
      <h2 className="mb-3 font-display text-[1.375rem] font-semibold text-[color:var(--design-ink)]">
        {title}
      </h2>
      <div className="space-y-3 font-body text-base leading-relaxed text-[color:var(--design-muted)]">
        {children}
      </div>
    </article>
  );
}