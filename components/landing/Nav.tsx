"use client";

import Link from "next/link";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { NAV_LINKS } from "@/lib/landing/constants";

export function Nav() {
  return (
    <header className="sticky top-0 z-40 border-b border-[color:var(--design-rule)] bg-[color-mix(in_srgb,var(--design-paper)_85%,transparent)] backdrop-blur supports-[backdrop-filter]:bg-[color-mix(in_srgb,var(--design-paper)_70%,transparent)]">
      <div className="mx-auto flex max-w-[var(--design-container)] items-center justify-between px-6 py-4 lg:px-8">
        <Link
          href="/"
          className="flex items-center gap-2 font-display text-base font-medium tracking-tight text-[color:var(--design-ink)]"
        >
          <span
            aria-hidden
            className="grid h-6 w-6 place-items-center rounded-sm border border-[color:var(--design-ink)] font-mono text-[10px] leading-none"
          >
            ✓
          </span>
          <span>Taskwise</span>
          <span className="hidden font-mono text-[11px] uppercase tracking-[0.2em] text-[color:var(--design-muted)] sm:inline">
            v0.1 alpha
          </span>
        </Link>

        <nav aria-label="Primary" className="hidden items-center gap-6 md:flex">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="font-mono text-[11px] uppercase tracking-[0.18em] text-[color:var(--design-muted)] transition-colors hover:text-[color:var(--design-ink)]"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <ThemeToggle variant="icon" />
          <Link
            href="/app"
            className="inline-flex items-center gap-2 rounded-md border border-[color:var(--design-ink)] bg-foreground px-3 py-1.5 font-mono text-[11px] uppercase tracking-[0.16em] text-[color:var(--design-primary-foreground)] transition-colors hover:bg-[color-mix(in_srgb,var(--design-ink)_85%,transparent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--design-accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[color:var(--design-paper)]"
          >
            Open the app
            <span aria-hidden>→</span>
          </Link>
        </div>
      </div>
    </header>
  );
}