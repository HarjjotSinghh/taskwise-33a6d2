"use client";

import Link from "next/link";
import { Terminal, TypingAnimation, AnimatedSpan } from "@/components/registry/magicui/terminal";
import { BlurFade } from "@/components/registry/magicui/blur-fade";
import { HyperText } from "@/components/registry/magicui/hyper-text";
import { PRODUCT } from "@/lib/landing/constants";

// Command-line hero: a static prompt + a typing animation that walks through
// the four things a new user actually does on day one. The terminal owns the
// page's first impression — the copy underneath is the receipt for what's
// inside.
export function Hero() {
  return (
    <section
      aria-labelledby="hero-heading"
      className="relative isolate overflow-hidden border-b border-[color:var(--design-rule)] bg-background"
    >
      <div className="mx-auto max-w-[var(--design-container)] px-6 py-[var(--design-section-y)] lg:px-8">
        <div className="grid items-start gap-12 lg:grid-cols-[1.05fr_0.95fr]">
          {/* Copy column */}
          <div className="flex flex-col gap-6">
            <BlurFade delay={0.05} duration={0.5}>
              <p className="font-mono text-[11px] uppercase tracking-[0.32em] text-[color:var(--design-muted)]">
                <span className="mr-2 inline-block h-1.5 w-1.5 translate-y-[-1px] rounded-full bg-[color:var(--design-accent)] align-middle" />
                now in private alpha
              </p>
            </BlurFade>

            <BlurFade delay={0.1} duration={0.6}>
              <h1
                id="hero-heading"
                className="font-display text-[clamp(2.5rem,5.4vw,4.4rem)] font-semibold leading-[1.02] tracking-[-0.025em] text-[color:var(--design-ink)]"
              >
                <HyperText
                  as="span"
                  duration={900}
                  delay={120}
                  startOnView={false}
                  animateOnHover={false}
                  className="inline-block font-display"
                >
                  {PRODUCT.h1}
                </HyperText>
              </h1>
            </BlurFade>

            <BlurFade delay={0.2} duration={0.5}>
              <p className="max-w-xl text-base leading-relaxed text-[color:var(--design-muted)] sm:text-lg">
                {PRODUCT.dek}
              </p>
            </BlurFade>

            <BlurFade delay={0.3} duration={0.5}>
              <div className="mt-2 flex flex-wrap items-center gap-3">
                <Link
                  href="/app"
                  className="inline-flex items-center gap-2 rounded-md border border-[color:var(--design-ink)] bg-foreground px-5 py-2.5 font-mono text-xs uppercase tracking-[0.18em] text-[color:var(--design-primary-foreground)] transition-colors hover:bg-[color-mix(in_srgb,var(--design-ink)_85%,transparent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--design-accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[color:var(--design-paper)]"
                >
                  Open the app
                  <span aria-hidden>→</span>
                </Link>
                <Link
                  href="#quickstart"
                  className="inline-flex items-center gap-2 rounded-md border border-[color:var(--design-rule)] bg-transparent px-5 py-2.5 font-mono text-xs uppercase tracking-[0.18em] text-[color:var(--design-ink)] transition-colors hover:bg-[color:var(--design-surface)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--design-accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[color:var(--design-paper)]"
                >
                  See the quickstart
                  <span aria-hidden>↓</span>
                </Link>
              </div>
            </BlurFade>

            <BlurFade delay={0.4} duration={0.5}>
              <dl className="mt-2 grid grid-cols-3 gap-x-4 border-t border-[color:var(--design-rule)] pt-6 font-mono text-[11px] uppercase tracking-[0.18em] text-[color:var(--design-muted)]">
                <div>
                  <dt>Frame</dt>
                  <dd className="mt-1 text-[color:var(--design-ink)]">Solo</dd>
                </div>
                <div>
                  <dt>Storage</dt>
                  <dd className="mt-1 text-[color:var(--design-ink)]">Private</dd>
                </div>
                <div>
                  <dt>Export</dt>
                  <dd className="mt-1 text-[color:var(--design-ink)]">JSON</dd>
                </div>
              </dl>
            </BlurFade>
          </div>

          {/* Terminal column */}
          <BlurFade delay={0.25} duration={0.7} className="w-full">
            <div className="overflow-hidden rounded-lg border border-[color:var(--design-rule)] bg-[color:var(--design-surface)]">
              <div className="flex items-center justify-between border-b border-[color:var(--design-rule)] bg-background px-4 py-2.5">
                <div className="flex items-center gap-2">
                  <span aria-hidden className="h-2 w-2 rounded-full bg-[#FF5F57]" />
                  <span aria-hidden className="h-2 w-2 rounded-full bg-[#FEBC2E]" />
                  <span aria-hidden className="h-2 w-2 rounded-full bg-[#28C840]" />
                </div>
                <span className="font-mono text-[10px] uppercase tracking-[0.24em] text-[color:var(--design-muted)]">
                  taskwise · session
                </span>
                <span aria-hidden className="font-mono text-[10px] tracking-[0.16em] text-[color:var(--design-muted)]">
                  ⌘K
                </span>
              </div>

              <Terminal
                startOnView={false}
                sequence
                className="w-full !max-w-none !rounded-none !border-0 !bg-transparent"
              >
                <AnimatedSpan className="font-mono text-xs text-[color:var(--design-muted)]">
                  <span aria-hidden className="text-[color:var(--design-accent)]">$</span>{" "}
                  <span className="text-[color:var(--design-ink)]">taskwise</span>{" "}
                  <span className="text-[color:var(--design-muted)]">today</span>
                </AnimatedSpan>

                <TypingAnimation
                  duration={42}
                  delay={500}
                  startOnView={false}
                  className="font-mono text-xs text-[color:var(--design-ink)]"
                >
                  {`› 3 due today · 1 overdue · 2 high priority`}
                </TypingAnimation>

                <AnimatedSpan className="font-mono text-xs text-[color:var(--design-muted)]">
                  <span aria-hidden className="text-[color:var(--design-accent)]">$</span>{" "}
                  <span className="text-[color:var(--design-ink)]">taskwise</span>{" "}
                  <span className="text-[color:var(--design-muted)]">done</span>
                </AnimatedSpan>

                <TypingAnimation
                  duration={36}
                  delay={1500}
                  startOnView={false}
                  className="font-mono text-xs text-[color:var(--design-ink)]"
                >
                  {`✓ Review weekly analytics      10:01`}
                </TypingAnimation>

                <TypingAnimation
                  duration={32}
                  delay={2200}
                  startOnView={false}
                  className="font-mono text-xs text-[color:var(--design-ink)]"
                >
                  {`+1 closed today · streak 4 days`}
                </TypingAnimation>

                <AnimatedSpan className="font-mono text-xs text-[color:var(--design-muted)]">
                  <span aria-hidden className="text-[color:var(--design-accent)]">$</span>{" "}
                  <span className="text-[color:var(--design-ink)] opacity-60">▍</span>
                </AnimatedSpan>
              </Terminal>
            </div>

            <p className="mt-3 font-mono text-[10px] uppercase tracking-[0.22em] text-[color:var(--design-muted)]">
              every action lives in the same place — no modals, no popovers.
            </p>
          </BlurFade>
        </div>
      </div>
    </section>
  );
}