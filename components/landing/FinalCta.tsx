"use client";

import Link from "next/link";
import { BlurFade } from "@/components/registry/magicui/blur-fade";

// Closing band — one project, one task, one checkmark. The whole funnel
// narrowed down to a single action; the surface matches.
export function FinalCta() {
  return (
    <section
      aria-labelledby="final-cta-heading"
      className="relative border-b border-[color:var(--design-rule)] bg-background"
    >
      <div className="mx-auto max-w-[var(--design-container)] px-6 py-[var(--design-section-y)] lg:px-8">
        <BlurFade inView inViewMargin="-10%" duration={0.55}>
          <div className="grid items-end gap-10 border border-[color:var(--design-rule)] bg-[color:var(--design-surface)] p-8 md:grid-cols-[1.4fr_1fr] md:p-12">
            <div className="flex flex-col gap-4">
              <p className="font-mono text-[11px] uppercase tracking-[0.32em] text-[color:var(--design-muted)]">
                <span aria-hidden className="mr-2 text-[color:var(--design-accent)]">§</span>
                06 — begin
              </p>
              <h2
                id="final-cta-heading"
                className="font-display text-[clamp(2rem,4.6vw,3.5rem)] font-semibold leading-[1.04] tracking-[-0.025em] text-[color:var(--design-ink)]"
              >
                One project. One task. One checkmark.
              </h2>
              <p className="max-w-md text-base leading-relaxed text-[color:var(--design-muted)]">
                The rest is whatever your work looks like this week.
              </p>
            </div>

            <div className="flex flex-col gap-3 md:items-end md:text-right">
              <Link
                href="/app"
                className="inline-flex items-center gap-2 self-start rounded-md border border-[color:var(--design-ink)] bg-foreground px-6 py-3 font-mono text-xs uppercase tracking-[0.18em] text-[color:var(--design-primary-foreground)] transition-colors hover:bg-[color-mix(in_srgb,var(--design-ink)_85%,transparent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--design-accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[color:var(--design-surface)] md:self-end"
              >
                Open Taskwise
                <span aria-hidden>→</span>
              </Link>
              <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[color:var(--design-muted)]">
                no signup gate · opens instantly at /app
              </p>
            </div>
          </div>
        </BlurFade>
      </div>
    </section>
  );
}