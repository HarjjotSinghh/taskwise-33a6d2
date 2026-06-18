import type { Metadata } from "next";
import Link from "next/link";
import { Nav } from "@/components/landing/Nav";
import { Footer } from "@/components/landing/Footer";
import { PRODUCT } from "@/lib/landing/constants";

export const metadata: Metadata = {
  title: `Terms — ${PRODUCT.name}`,
  description: `The basic agreement for using ${PRODUCT.name}.`,
  openGraph: {
    title: `Terms — ${PRODUCT.name}`,
    description: `The basic agreement for using ${PRODUCT.name}.`,
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: `Terms — ${PRODUCT.name}`,
    description: `The basic agreement for using ${PRODUCT.name}.`,
  },
};

export default function Page() {
  return (
    <>
      <Nav />
      <main
        id="main"
        className="bg-background text-[color:var(--design-ink)]"
      >
        <section className="mx-auto max-w-[var(--design-container)] px-6 py-[var(--design-section-y)]">
          {/* Header block — leads straight, no eyebrow */}
          <div className="max-w-3xl">
            <p className="font-mono text-xs uppercase tracking-[0.18em] text-[color:var(--design-muted)]">
              /legal
            </p>
            <h1 className="mt-3 font-display text-[2.75rem] font-bold leading-[1.05] text-[color:var(--design-ink)] sm:text-5xl">
              Terms of service
            </h1>
            <p className="mt-4 font-body text-sm text-[color:var(--design-muted)]">
              Last updated: 2026
            </p>
            <p className="mt-8 max-w-2xl font-body text-base leading-relaxed text-[color:var(--design-ink)]/80">
              The basic agreement for using {PRODUCT.name}. Plain language, no
              surprises — read it once, get on with your day.
            </p>
          </div>

          {/* Hairline */}
          <div className="mt-12 h-px w-full bg-[color:var(--design-rule)]" />

          {/* Use */}
          <section className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-[180px_1fr]">
            <h2 className="font-display text-2xl font-semibold text-[color:var(--design-ink)]">
              Use
            </h2>
            <div className="max-w-2xl space-y-4 font-body text-base leading-relaxed text-[color:var(--design-ink)]/80">
              <p>
                {PRODUCT.name} is provided as-is. You can use it for personal
                or commercial work.
              </p>
              <p>
                Don&apos;t abuse the service &mdash; no automated scraping, no
                attempting to break the system, no using it to harm others.
              </p>
            </div>
          </section>

          {/* Account */}
          <section className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-[180px_1fr]">
            <h2 className="font-display text-2xl font-semibold text-[color:var(--design-ink)]">
              Account
            </h2>
            <div className="max-w-2xl space-y-4 font-body text-base leading-relaxed text-[color:var(--design-ink)]/80">
              <p>You&apos;re responsible for activity under your account.</p>
              <p>Keep your password private.</p>
              <p>
                If you suspect unauthorized access, sign out and{" "}
                <Link
                  href="mailto:hello@taskwise.app"
                  className="text-[color:var(--design-tertiary)] underline-offset-4 transition-colors hover:underline"
                >
                  email us
                </Link>
                .
              </p>
            </div>
          </section>

          {/* Content */}
          <section className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-[180px_1fr]">
            <h2 className="font-display text-2xl font-semibold text-[color:var(--design-ink)]">
              Content
            </h2>
            <div className="max-w-2xl space-y-4 font-body text-base leading-relaxed text-[color:var(--design-ink)]/80">
              <p>You own the entries and data you create.</p>
              <p>
                By using the service you give us permission to store and serve
                your data back to you.
              </p>
            </div>
          </section>

          {/* Termination */}
          <section className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-[180px_1fr]">
            <h2 className="font-display text-2xl font-semibold text-[color:var(--design-ink)]">
              Termination
            </h2>
            <div className="max-w-2xl space-y-4 font-body text-base leading-relaxed text-[color:var(--design-ink)]/80">
              <p>You can delete your account at any time.</p>
              <p>We may suspend accounts that violate these terms.</p>
            </div>
          </section>

          {/* No warranty */}
          <section className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-[180px_1fr]">
            <h2 className="font-display text-2xl font-semibold text-[color:var(--design-ink)]">
              No warranty
            </h2>
            <div className="max-w-2xl space-y-4 font-body text-base leading-relaxed text-[color:var(--design-ink)]/80">
              <p>
                The service is provided &ldquo;as is&rdquo; without warranty of
                any kind.
              </p>
              <p>
                To the maximum extent permitted by law, we&apos;re not liable
                for indirect damages.
              </p>
            </div>
          </section>

          {/* Contact */}
          <section className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-[180px_1fr]">
            <h2 className="font-display text-2xl font-semibold text-[color:var(--design-ink)]">
              Contact
            </h2>
            <div className="max-w-2xl space-y-4 font-body text-base leading-relaxed text-[color:var(--design-ink)]/80">
              <p>Questions?</p>
              <p>
                <Link
                  href="mailto:hello@taskwise.app"
                  className="inline-flex items-center gap-2 text-[color:var(--design-tertiary)] underline-offset-4 transition-colors hover:underline"
                >
                  <span className="font-mono text-sm">hello@taskwise.app</span>
                </Link>
              </p>
            </div>
          </section>

          {/* Closing rule + back link */}
          <div className="mt-16 h-px w-full bg-[color:var(--design-rule)]" />
          <div className="mt-8 flex items-center justify-between">
            <Link
              href="/"
              className="font-mono text-xs uppercase tracking-[0.18em] text-[color:var(--design-muted)] underline-offset-4 transition-colors hover:text-[color:var(--design-ink)] hover:underline"
            >
              ← Back home
            </Link>
            <p className="font-mono text-xs uppercase tracking-[0.18em] text-[color:var(--design-muted)]">
              {PRODUCT.name} · v1
            </p>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}