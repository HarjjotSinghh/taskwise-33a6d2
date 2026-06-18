"use client";

import { motion, useReducedMotion } from "motion/react";
import { BlurFade } from "@/components/registry/magicui/blur-fade";
import {
  AnimatedList,
  AnimatedListItem} from "@/components/registry/magicui/animated-list";
import { AnimatedGridPattern } from "@/components/registry/magicui/animated-grid-pattern";
import { NumberTicker } from "@/components/registry/magicui/number-ticker";
import { TRACE } from "@/lib/landing/constants";

// Signature moment — the calm spring on a single oversized checkmark. The
// product's whole promise compressed to one motion: marked complete, no
// toast, no confirmation modal. The trace on the right is the consequence
// of doing that once, then again, then again.
export function Signature() {
  const reduced = useReducedMotion();
  const checkTransition = reduced
    ? { duration: 0 }
    : { type: "spring" as const, stiffness: 180, damping: 16, mass: 0.9 };

  return (
    <section
      id="signature"
      aria-labelledby="signature-heading"
      className="relative isolate overflow-hidden border-b border-[color:var(--design-rule)] bg-[color:var(--design-surface)]"
    >
      <AnimatedGridPattern
        numSquares={28}
        maxOpacity={0.08}
        duration={3}
        repeatDelay={2}
        className="absolute inset-0 h-full w-full fill-[color-mix(in_srgb,var(--design-ink)_40%,transparent)] opacity-20 [mask-image:radial-gradient(ellipse_at_center,white,transparent_75%)]"
      />

      <div className="relative mx-auto max-w-[var(--design-container)] px-6 py-[var(--design-section-y)] lg:px-8">
        <BlurFade inView inViewMargin="-10%" duration={0.5}>
          <div className="flex flex-col gap-2 border-b border-[color:var(--design-rule)] pb-6">
            <p className="font-mono text-[11px] uppercase tracking-[0.32em] text-[color:var(--design-muted)]">
              <span aria-hidden className="mr-2 text-[color:var(--design-accent)]">§</span>
              03 — signature
            </p>
            <h2
              id="signature-heading"
              className="font-display text-[clamp(1.75rem,3.2vw,2.5rem)] font-semibold leading-[1.05] tracking-[-0.02em] text-[color:var(--design-ink)]"
            >
              One checkmark. No celebration.
            </h2>
            <p className="max-w-xl text-sm text-[color:var(--design-muted)]">
              A status flip is the smallest event in the app — and we made the motion match.
              One stroke, calm spring, no toast.
            </p>
          </div>
        </BlurFade>

        <div className="mt-10 grid items-center gap-12 lg:grid-cols-[0.9fr_1.1fr]">
          {/* Oversized checkmark */}
          <BlurFade inView inViewMargin="-10%" delay={0.1} duration={0.6}>
            <div className="relative mx-auto flex aspect-square w-full max-w-[18rem] items-center justify-center rounded-full border border-[color:var(--design-rule)] bg-background">
              <motion.svg
                viewBox="0 0 120 120"
                role="img"
                aria-label="Oversized checkmark animating into place"
                className="h-1/2 w-1/2"
                initial={{ pathLength: 0, opacity: 0 }}
                whileInView={{ pathLength: 1, opacity: 1 }}
                viewport={{ once: true, amount: 0.6 }}
                transition={checkTransition}
              >
                <motion.path
                  d="M 22 64 L 50 90 L 100 34"
                  fill="transparent"
                  stroke="currentColor"
                  strokeWidth="10"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="text-[color:var(--design-ink)]"
                />
              </motion.svg>
              <span
                aria-hidden
                className="pointer-events-none absolute -bottom-3 left-1/2 -translate-x-1/2 font-mono text-[10px] uppercase tracking-[0.28em] text-[color:var(--design-muted)]"
              >
                marked complete · 0.4s
              </span>
            </div>
          </BlurFade>

          {/* Trace feed */}
          <BlurFade inView inViewMargin="-10%" delay={0.15} duration={0.5}>
            <div className="overflow-hidden rounded-lg border border-[color:var(--design-rule)] bg-background">
              <div className="flex items-center justify-between border-b border-[color:var(--design-rule)] bg-[color:var(--design-surface)] px-5 py-2.5 font-mono text-[10px] uppercase tracking-[0.22em] text-[color:var(--design-muted)]">
                <span>today · live trace</span>
                <span className="inline-flex items-center gap-1.5">
                  <span
                    aria-hidden
                    className="inline-block h-1.5 w-1.5 rounded-full bg-[color:var(--design-accent)]"
                  />
                  online
                </span>
              </div>

              <AnimatedList delay={1400} className="gap-0 divide-y divide-[color:var(--design-rule)]">
                {TRACE.map((entry) => (
                  <AnimatedListItem key={`${entry.time}-${entry.task}`}>
                    <div className="grid grid-cols-[3.5rem_1fr_auto] items-baseline gap-3 px-5 py-3 font-mono text-xs text-[color:var(--design-ink)]">
                      <span className="text-[color:var(--design-muted)]">{entry.time}</span>
                      <span className="truncate">
                        <span className="mr-2 text-[color:var(--design-accent)]" aria-hidden>
                          ✓
                        </span>
                        {entry.task}
                      </span>
                      <span className="truncate text-[10px] uppercase tracking-[0.18em] text-[color:var(--design-muted)]">
                        {entry.project}
                      </span>
                    </div>
                  </AnimatedListItem>
                ))}
              </AnimatedList>

              <div className="flex items-center justify-between gap-3 border-t border-[color:var(--design-rule)] bg-[color:var(--design-surface)] px-5 py-3 font-mono text-[10px] uppercase tracking-[0.22em] text-[color:var(--design-muted)]">
                <span>
                  showing{" "}
                  <span className="text-[color:var(--design-ink)] tabular-nums">
                    <NumberTicker value={TRACE.length} delay={0.2} className="text-current"/>
                  </span>{" "}
                  of{" "}
                  <span className="text-[color:var(--design-ink)] tabular-nums">
                    <NumberTicker value={12} delay={0.3} className="text-current"/>
                  </span>{" "}
                  today
                </span>
                <span className="hidden sm:inline">refreshes on next completion</span>
              </div>
            </div>
          </BlurFade>
        </div>
      </div>
    </section>
  );
}