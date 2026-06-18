import Link from "next/link";
import { PRODUCT } from "@/lib/landing/constants";

const FOOTER_NAV = [
  { href: "/privacy", label: "Privacy" },
  { href: "/terms", label: "Terms" },
  { href: "#quickstart", label: "Quickstart" },
  { href: "/app", label: "Open the app" }] as const;

export function Footer() {
  return (
    <footer
      aria-labelledby="footer-heading"
      className="border-t border-[color:var(--design-rule)] bg-background"
    >
      <div className="mx-auto max-w-[var(--design-container)] px-6 py-12 lg:px-8">
        <div className="flex flex-col gap-10 md:flex-row md:items-start md:justify-between">
          <div className="flex flex-col gap-3">
            <h2
              id="footer-heading"
              className="font-display text-lg font-medium tracking-tight text-[color:var(--design-ink)]"
            >
              {PRODUCT.name}
            </h2>
            <p className="max-w-sm text-sm leading-relaxed text-[color:var(--design-muted)]">
              Built for the work between meetings.
            </p>
            <p className="mt-2 font-mono text-[11px] uppercase tracking-[0.18em] text-[color:var(--design-muted)]">
              v0.1 alpha · build {new Date().getFullYear()}
            </p>
          </div>

          <nav aria-label="Footer" className="flex flex-col gap-3 md:items-end">
            {FOOTER_NAV.map((link) => (
              <Link
                key={`${link.href}-${link.label}`}
                href={link.href}
                className="font-mono text-[11px] uppercase tracking-[0.18em] text-[color:var(--design-muted)] transition-colors hover:text-[color:var(--design-ink)]"
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="mt-12 flex flex-col gap-4 border-t border-[color:var(--design-rule)] pt-6 font-mono text-[10px] uppercase tracking-[0.22em] text-[color:var(--design-muted)] md:flex-row md:items-center md:justify-between">
          <span>© {new Date().getFullYear()} · solo project</span>
          <span>made for one — not optimized for teams</span>
        </div>
      </div>
    </footer>
  );
}