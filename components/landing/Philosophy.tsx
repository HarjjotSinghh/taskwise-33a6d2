"use client";

import { BlurFade } from "@/components/registry/magicui/blur-fade";
import { Marquee } from "@/components/registry/magicui/marquee";

// Feature category chips — non-credibility content for the marquee band.
// They mirror the [TODO] / [IN PROGRESS] / [DONE] motif from the design
// blueprint and name what the product actually is, not fabricated logos.
const FEATURE_CHIPS = [
  "projects",
  "tasks",
  "due dates",
  "priorities",
  "today view",
  "private",
  "offline",
  "json export",
  "one workspace",
  "no mentions",
  "no notifications",
  "no team mode",
  "calm motion",
  "your data"] as const;

// Manifesto block — the worldview that justifies the design choices. Voice
// is pragmatic on the spec, poetic on the brand notes; both agree that the
// product is for the work between meetings, so the prose lives there.
export function Philosophy() {
  return (
    <section
      aria-labelledby="philosophy-heading"
      className="relative border-b border-[color:var(--design-rule)] bg-background"
    >
      <div className="mx-auto max-w-[var(--design-container)] px-6 py-[var(--design-section-y)] lg:px-8">
        <BlurFade inView inViewMargin="-10%" duration={0.6}>
          <div className="grid gap-12 md:grid-cols-[5rem_1fr] md:gap-14">
            <p className="font-mono text-[11px] uppercase tracking-[0.32em] text-[color:var(--design-muted)]">
              <span aria-hidden className="mr-2 text-[color:var(--design-accent)]">§</span>
              04 — why
            </p>
            <div className="flex flex-col gap-8">
              <h2
                id="philosophy-heading"
                className="font-display text-[clamp(1.75rem,3.4vw,2.75rem)] font-semibold leading-[1.08] tracking-[-0.02em] text-[color:var(--design-ink)] text-balance"
              >
                Taskwise is the space between meetings.
              </h2>

              <blockquote className="border-l border-[color:var(--design-rule)] pl-6 text-base leading-relaxed text-[color:var(--design-muted)] md:text-lg">
                <p>
                  We didn&apos;t build another team tracker. We didn&apos;t build a kanban
                  board with three new skins. We built the place you go when the team isn&apos;t
                  watching — the deep work, the side projects, the half-formed ideas that
                  still need a due date before they earn one.
                </p>
                <p className="mt-4">
                  Solo work has its own shape. It has a Monday morning and a Friday afternoon.
                  It has tasks you remember and tasks you forgot. Taskwise respects that shape
                  and gets out of the way for the rest.
                </p>
              </blockquote>

              <dl className="grid grid-cols-1 gap-6 border-t border-[color:var(--design-rule)] pt-6 sm:grid-cols-3">
                <div>
                  <dt className="font-mono text-[11px] uppercase tracking-[0.22em] text-[color:var(--design-muted)]">
                    scope
                  </dt>
                  <dd className="mt-2 font-display text-lg text-[color:var(--design-ink)]">
                    One user. One workspace. Private.
                  </dd>
                </div>
                <div>
                  <dt className="font-mono text-[11px] uppercase tracking-[0.22em] text-[color:var(--design-muted)]">
                    motion
                  </dt>
                  <dd className="mt-2 font-display text-lg text-[color:var(--design-ink)]">
                    Calm. No celebration. No confetti.
                  </dd>
                </div>
                <div>
                  <dt className="font-mono text-[11px] uppercase tracking-[0.22em] text-[color:var(--design-muted)]">
                    data
                  </dt>
                  <dd className="mt-2 font-display text-lg text-[color:var(--design-ink)]">
                    Yours. Exported in a single JSON file.
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        </BlurFade>

        <Marquee
          pauseOnHover
          className="mt-12 border-y border-[color:var(--design-rule)] bg-[color:var(--design-surface)] [mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)] [--duration:38s] [--gap:2.5rem]"
          aria-label="Taskwise feature keywords"
        >
          {FEATURE_CHIPS.map((chip) => (
            <span
              key={chip}
              className="font-mono text-[11px] uppercase tracking-[0.32em] text-[color:var(--design-muted)] whitespace-nowrap"
            >
              [{chip}]
            </span>
          ))}
        </Marquee>
      </div>
    </section>
  );
}