"use client";

import { BlurFade } from "@/components/registry/magicui/blur-fade";
import { QUICKSTART } from "@/lib/landing/constants";

// Three command-style steps a new user can copy. The language is the same
// vocabulary the CLI / app uses internally — no translation layer, no
// "marketing" labels over the real verb.
export function Quickstart() {
  return (
    <section
      id="quickstart"
      aria-labelledby="quickstart-heading"
      className="relative border-b border-[color:var(--design-rule)] bg-background"
    >
      <div className="mx-auto max-w-[var(--design-container)] px-6 py-[var(--design-section-y)] lg:px-8">
        <BlurFade inView inViewMargin="-10%" duration={0.5}>
          <div className="flex flex-col gap-2 border-b border-[color:var(--design-rule)] pb-6">
            <p className="font-mono text-[11px] uppercase tracking-[0.32em] text-[color:var(--design-muted)]">
              <span aria-hidden className="mr-2 text-[color:var(--design-accent)]">§</span>
              01 — quickstart
            </p>
            <h2
              id="quickstart-heading"
              className="font-display text-[clamp(1.75rem,3.2vw,2.5rem)] font-semibold leading-[1.05] tracking-[-0.02em] text-[color:var(--design-ink)]"
            >
              Three steps. Eight seconds.
            </h2>
            <p className="max-w-xl text-sm text-[color:var(--design-muted)]">
              The shortest path from opening the app to having a project with a real task in it.
            </p>
          </div>
        </BlurFade>

        <ol className="mt-8 flex flex-col">
          {QUICKSTART.map((item, i) => (
            <BlurFade
              key={item.step}
              inView
              inViewMargin="-10%"
              delay={i * 0.06}
              duration={0.5}
            >
              <li
                className={
                  "grid items-start gap-6 border-t border-[color:var(--design-rule)] py-6 md:grid-cols-[3.5rem_1fr_minmax(0,1.4fr)] md:gap-10"
                }
              >
                <span className="font-mono text-xs uppercase tracking-[0.18em] text-[color:var(--design-muted)] md:pt-1">
                  step {item.step}
                </span>
                <div className="font-mono text-sm leading-relaxed text-[color:var(--design-ink)] md:py-2">
                  <span aria-hidden className="select-none text-[color:var(--design-accent)]">
                    $&nbsp;
                  </span>
                  <code className="break-words text-[color:var(--design-ink)]">{item.command}</code>
                </div>
                <p className="text-sm leading-relaxed text-[color:var(--design-muted)] md:py-2 md:text-right">
                  {item.note}
                </p>
              </li>
            </BlurFade>
          ))}
          <li
            aria-hidden
            className="border-t border-[color:var(--design-rule)]"
          />
        </ol>
      </div>
    </section>
  );
}