"use client";

import { BlurFade } from "@/components/registry/magicui/blur-fade";
import { FAQ } from "@/lib/landing/constants";

// Native <details> accordion — keeps the FAQ accessible without a JS island
// or a controlled component. Each entry opens and closes on its own; the
// browser handles focus + keyboard.
export function Faq() {
  return (
    <section
      id="faq"
      aria-labelledby="faq-heading"
      className="relative border-b border-[color:var(--design-rule)] bg-background"
    >
      <div className="mx-auto max-w-[var(--design-container)] px-6 py-[var(--design-section-y)] lg:px-8">
        <BlurFade inView inViewMargin="-10%" duration={0.5}>
          <div className="flex flex-col gap-2 border-b border-[color:var(--design-rule)] pb-6">
            <p className="font-mono text-[11px] uppercase tracking-[0.32em] text-[color:var(--design-muted)]">
              <span aria-hidden className="mr-2 text-[color:var(--design-accent)]">§</span>
              05 — faq
            </p>
            <h2
              id="faq-heading"
              className="font-display text-[clamp(1.75rem,3.2vw,2.5rem)] font-semibold leading-[1.05] tracking-[-0.02em] text-[color:var(--design-ink)]"
            >
              Things people ask before they sign in.
            </h2>
          </div>
        </BlurFade>

        <ul role="list" className="mt-2 divide-y divide-[color:var(--design-rule)] border-t border-[color:var(--design-rule)]">
          {FAQ.map((item, i) => (
            <BlurFade
              key={item.q}
              inView
              inViewMargin="-10%"
              delay={i * 0.04}
              duration={0.45}
              className="contents"
            >
              <li>
                <details className="group">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 font-display text-lg text-[color:var(--design-ink)] transition-colors hover:text-[color-mix(in_srgb,var(--design-ink)_80%,transparent)] [&::-webkit-details-marker]:hidden">
                    <span>{item.q}</span>
                    <span
                      aria-hidden
                      className="grid h-7 w-7 shrink-0 place-items-center rounded-full border border-[color:var(--design-rule)] font-mono text-sm text-[color:var(--design-muted)] transition-transform group-open:rotate-45"
                    >
                      +
                    </span>
                  </summary>
                  <div className="pb-6 pr-12 text-sm leading-relaxed text-[color:var(--design-muted)] md:text-base">
                    {item.a}
                  </div>
                </details>
              </li>
            </BlurFade>
          ))}
        </ul>
      </div>
    </section>
  );
}