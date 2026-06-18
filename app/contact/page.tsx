import type { Metadata } from "next";
import Link from "next/link";
import { Nav } from "@/components/landing/Nav";
import { Footer } from "@/components/landing/Footer";
import { PRODUCT } from "@/lib/landing/constants";

export const metadata: Metadata = {
  title: `Contact — ${PRODUCT.name}`,
  description: `Get in touch with the ${PRODUCT.name} team. We read every message and reply within 1–2 business days.`,
  openGraph: {
    title: `Contact — ${PRODUCT.name}`,
    description: `Get in touch with the ${PRODUCT.name} team. We read every message and reply within 1–2 business days.`,
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: `Contact — ${PRODUCT.name}`,
    description: `Get in touch with the ${PRODUCT.name} team. We read every message and reply within 1–2 business days.`,
  },
};

export default function ContactPage() {
  return (
    <>
      <Nav />
      <main
        id="main"
        className="bg-background text-[color:var(--design-ink)]"
      >
        <section className="mx-auto max-w-[var(--design-container)] px-6 py-[var(--design-section-y)]">
          <div className="grid gap-[var(--design-3xl)] lg:grid-cols-[1.1fr_1fr] lg:gap-[var(--design-2xl)]">
            {/* Left — lead */}
            <div className="space-y-[var(--design-lg)]">
              <h1 className="font-display text-[2.75rem] font-bold leading-[1.05] tracking-tight text-balance text-[color:var(--design-ink)]">
                Get in touch
              </h1>
              <p className="max-w-xl font-body text-base leading-relaxed text-[color:var(--design-muted)] text-pretty">
                The best way to reach the team is email. We read every message
                and reply within 1–2 business days.
              </p>

              <div className="flex items-center gap-3 pt-[var(--design-sm)]">
                <span
                  aria-hidden
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[color:var(--design-rule)] bg-[color:var(--design-surface)] font-mono text-sm text-[color:var(--design-accent)]"
                >
                  @
                </span>
                <Link
                  href="mailto:hello@taskwise.app"
                  className="font-display text-2xl font-semibold text-[color:var(--design-ink)] underline decoration-[color:var(--design-accent)] decoration-2 underline-offset-[6px] transition-opacity hover:opacity-70"
                >
                  hello@taskwise.app
                </Link>
              </div>
            </div>

            {/* Right — what to include card */}
            <aside className="rounded-[24px] border border-[color:var(--design-rule)] bg-[color:var(--design-surface)] p-[var(--design-xl)] shadow-[0_1px_0_rgba(10,10,11,0.04)]">
              <div className="mb-[var(--design-md)] flex items-center gap-2">
                <span
                  aria-hidden
                  className="h-1.5 w-1.5 rounded-full bg-[color:var(--design-accent)]"
                />
                <p className="font-mono text-xs font-medium uppercase tracking-[0.14em] text-[color:var(--design-muted)]">
                  What to include
                </p>
              </div>

              <ul className="space-y-[var(--design-md)] font-body text-[15px] leading-relaxed text-[color:var(--design-ink)]">
                {[
                  "What you were trying to do",
                  "What happened instead",
                  "Your browser + OS if it's a bug",
                  "A screenshot if you have one",
                ].map((line) => (
                  <li key={line} className="flex items-start gap-3">
                    <span
                      aria-hidden
                      className="mt-[10px] inline-block h-px w-4 shrink-0 bg-[color:var(--design-accent)]"
                    />
                    <span>{line}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-[var(--design-xl)] border-t border-[color:var(--design-rule)] pt-[var(--design-md)]">
                <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[color:var(--design-muted)]">
                  Response time
                </p>
                <p className="mt-1 font-body text-sm text-[color:var(--design-ink)]">
                  1–2 business days · every message is read by a human.
                </p>
              </div>
            </aside>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}