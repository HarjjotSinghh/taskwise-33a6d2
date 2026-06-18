"use client";

import { BlurFade } from "@/components/registry/magicui/blur-fade";
import { ENDPOINTS } from "@/lib/landing/constants";

const METHOD_COLORS: Record<string, string> = {
  GET: "text-[color:var(--design-accent)]",
  POST: "text-[color:var(--design-ink)]",
  PATCH: "text-[color:var(--design-ink)]",
  DELETE: "text-[color:var(--design-ink)] opacity-60"};

// Capability table — endpoints as scannable rows. Same surface the user
// hits from the quickstart, just at the API layer. Nothing here that the
// app doesn't already call.
export function Endpoints() {
  return (
    <section
      id="endpoints"
      aria-labelledby="endpoints-heading"
      className="relative border-b border-[color:var(--design-rule)] bg-background"
    >
      <div className="mx-auto max-w-[var(--design-container)] px-6 py-[var(--design-section-y)] lg:px-8">
        <BlurFade inView inViewMargin="-10%" duration={0.5}>
          <div className="flex flex-col gap-2 border-b border-[color:var(--design-rule)] pb-6">
            <p className="font-mono text-[11px] uppercase tracking-[0.32em] text-[color:var(--design-muted)]">
              <span aria-hidden className="mr-2 text-[color:var(--design-accent)]">§</span>
              02 — endpoints
            </p>
            <h2
              id="endpoints-heading"
              className="font-display text-[clamp(1.75rem,3.2vw,2.5rem)] font-semibold leading-[1.05] tracking-[-0.02em] text-[color:var(--design-ink)]"
            >
              The whole surface, eight routes.
            </h2>
            <p className="max-w-xl text-sm text-[color:var(--design-muted)]">
              Every screen in the app reads from one of these. Nothing hidden, nothing
              deprecated by next release.
            </p>
          </div>
        </BlurFade>

        <div className="mt-8 overflow-hidden rounded-lg border border-[color:var(--design-rule)]">
          <div className="grid grid-cols-[5.5rem_1fr] gap-x-4 border-b border-[color:var(--design-rule)] bg-[color:var(--design-surface)] px-5 py-3 font-mono text-[11px] uppercase tracking-[0.22em] text-[color:var(--design-muted)] sm:grid-cols-[5.5rem_1fr_1.4fr]">
            <span>method</span>
            <span>path</span>
            <span className="hidden sm:block">purpose</span>
          </div>
          <ul role="list" className="divide-y divide-[color:var(--design-rule)]">
            {ENDPOINTS.map((row, i) => (
              <BlurFade
                key={`${row.method}-${row.path}`}
                inView
                inViewMargin="-10%"
                delay={i * 0.04}
                duration={0.4}
                className="contents"
              >
                <li className="grid grid-cols-[5.5rem_1fr] items-baseline gap-x-4 px-5 py-4 font-mono text-xs text-[color:var(--design-ink)] sm:grid-cols-[5.5rem_1fr_1.4fr]">
                  <span
                    className={`text-[11px] uppercase tracking-[0.18em] ${METHOD_COLORS[row.method] ?? "text-[color:var(--design-ink)]"}`}
                  >
                    {row.method}
                  </span>
                  <span className="break-all text-[color:var(--design-ink)]">{row.path}</span>
                  <span className="col-span-2 mt-1 font-body text-[13px] leading-relaxed text-[color:var(--design-muted)] sm:col-span-1 sm:mt-0">
                    {row.purpose}
                  </span>
                </li>
              </BlurFade>
            ))}
          </ul>
        </div>

        <p className="mt-4 font-mono text-[10px] uppercase tracking-[0.22em] text-[color:var(--design-muted)]">
          auth: bearer token · responses are JSON · rate-limited per account, not per IP.
        </p>
      </div>
    </section>
  );
}