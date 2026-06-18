"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { motion } from "framer-motion";
import { signOut } from "@/lib/auth-client";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { cn } from "@/lib/utils";
import type { SessionContext } from "@/lib/server/auth-utils";

/**
 * Taskwise /app chrome.
 *
 * Paper-white surface, ink-black type, a single emerald accent. Sidebar
 * carries the brand mark, the four work surfaces, the user identity,
 * and a quiet sign-out. Header on mobile collapses the chrome into a
 * sticky top bar with the same nav strip.
 */
export function AppShell({
  children,
  session,
  navItems,
  brand = "App"}: {
  children: ReactNode;
  session: SessionContext;
  navItems: Array<{ href: string; label: string }>;
  brand?: string;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [signingOut, setSigningOut] = useState(false);

  // The auto-generated nav.config ships BRAND="App" by default; the lockfile
  // for this product reads "Taskwise" - override the placeholder so the
  // sidebar always shows the real mark, even before the post-processor runs.
  const displayBrand = brand === "App" ? "Taskwise" : brand;

  async function onSignOut() {
    setSigningOut(true);
    await signOut();
    router.push("/login");
    router.refresh();
  }

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      {/* Desktop sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-border bg-card md:flex">
        <div className="flex h-16 items-center gap-2 border-b border-border px-6">
          <CheckmarkMark />
          <div className="flex flex-col leading-tight">
            <span className="font-display text-lg font-semibold tracking-tight text-foreground">
              {displayBrand}
            </span>
            <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
              a calm workspace
            </span>
          </div>
        </div>

        <nav className="flex-1 space-y-0.5 p-3" aria-label="Primary">
          {navItems.map((item) => {
            const active =
              pathname === item.href ||
              (item.href !== "/app" && pathname?.startsWith(item.href + "/")) ||
              pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "group flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium",
                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card",
                  active
                    ? "bg-secondary text-foreground"
                    : "text-muted-foreground hover:bg-secondary/60 hover:text-foreground",
                )}
                data-testid={`nav-${(item.label ?? "").toLowerCase().replace(/\s+/g, "-")}`}
              >
                <NavGlyph href={item.href} active={active} />
                <span className="font-body">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-border p-3 space-y-2">
          <div className="flex items-center justify-between gap-2 rounded-md bg-background/40 px-3 py-2">
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-medium text-foreground" title={session.email}>
                {session.email}
              </p>
              <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
                signed in
              </p>
            </div>
            <ThemeToggle variant="icon" />
          </div>
          <button
            type="button"
            onClick={onSignOut}
            disabled={signingOut}
            className="w-full rounded-md border border-border bg-transparent px-3 py-1.5 text-xs font-medium text-foreground hover:bg-secondary disabled:opacity-60"
            data-testid="signout-desktop"
          >
            {signingOut ? "Signing out…" : "Sign out"}
          </button>
        </div>
      </aside>

      {/* Main column */}
      <div className="flex flex-1 flex-col">
        {/* Mobile header */}
        <header className="sticky top-0 z-10 flex h-14 items-center justify-between border-b border-border bg-background/95 px-4 backdrop-blur md:hidden">
          <div className="flex items-center gap-2">
            <CheckmarkMark className="h-5 w-5" />
            <span className="font-display text-base font-semibold tracking-tight">
              {displayBrand}
            </span>
          </div>
          <div className="flex items-center gap-1">
            <ThemeToggle variant="icon" />
            <button
              type="button"
              onClick={onSignOut}
              disabled={signingOut}
              className="rounded-md border border-border px-2.5 py-1 text-xs text-foreground hover:bg-secondary disabled:opacity-60"
              data-testid="signout-mobile"
            >
              {signingOut ? "…" : "Sign out"}
            </button>
          </div>
        </header>

        {/* Mobile nav strip */}
        <nav
          className="sticky top-14 z-10 flex gap-1 overflow-x-auto border-b border-border bg-background/95 px-4 py-2 md:hidden"
          aria-label="Primary"
        >
          {navItems.map((item) => {
            const active =
              pathname === item.href ||
              (item.href !== "/app" && pathname?.startsWith(item.href + "/")) ||
              pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "shrink-0 rounded-full px-3 py-1.5 text-xs font-medium",
                  active
                    ? "bg-primary text-primary-foreground"
                    : "bg-secondary text-secondary-foreground hover:bg-secondary/70",
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <main className="flex-1 px-4 py-6 md:px-8 md:py-10">{children}</main>
      </div>
    </div>
  );
}

/** A small ink-black checkmark - the signature glyph. */
function CheckmarkMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className={cn("h-5 w-5", className)}
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <motion.path
        d="M5 12.5l4.2 4.2L19 7"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.7, ease: [0.34, 1.4, 0.5, 1], delay: 0.05 }}
      />
    </svg>
  );
}

/** Tiny per-section glyph for the sidebar nav. */
function NavGlyph({ href, active }: { href: string; active: boolean }) {
  const stroke = active ? "currentColor" : "currentColor";
  const opacity = active ? "1" : "0.55";
  const common = { fill: "none", stroke, strokeWidth: 1.6, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, opacity };
  switch (true) {
    case href === "/app":
      // Home glyph - small inbox grid
      return (
        <svg viewBox="0 0 24 24" className="h-4 w-4" {...common}>
          <rect x="3.5" y="3.5" width="7" height="7" rx="1.5" />
          <rect x="13.5" y="3.5" width="7" height="7" rx="1.5" />
          <rect x="3.5" y="13.5" width="7" height="7" rx="1.5" />
          <rect x="13.5" y="13.5" width="7" height="7" rx="1.5" />
        </svg>
      );
    case href.endsWith("/today"):
      return (
        <svg viewBox="0 0 24 24" className="h-4 w-4" {...common}>
          <circle cx="12" cy="12" r="8" />
          <path d="M12 7v5l3 2" />
        </svg>
      );
    case href.endsWith("/projects"):
      return (
        <svg viewBox="0 0 24 24" className="h-4 w-4" {...common}>
          <path d="M3.5 7.5h6l2 2h9v9a1.5 1.5 0 01-1.5 1.5h-15a1.5 1.5 0 01-1.5-1.5v-9a1.5 1.5 0 011.5-1.5z" />
        </svg>
      );
    case href.endsWith("/tasks"):
      return (
        <svg viewBox="0 0 24 24" className="h-4 w-4" {...common}>
          <path d="M4 6h11" />
          <path d="M4 12h16" />
          <path d="M4 18h7" />
        </svg>
      );
    case href.endsWith("/settings"):
      return (
        <svg viewBox="0 0 24 24" className="h-4 w-4" {...common}>
          <circle cx="12" cy="12" r="3" />
          <path d="M19.4 15a1.7 1.7 0 00.3 1.8l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.7 1.7 0 00-1.8-.3 1.7 1.7 0 00-1 1.5V21a2 2 0 11-4 0v-.1a1.7 1.7 0 00-1.1-1.5 1.7 1.7 0 00-1.8.3l-.1.1a2 2 0 11-2.8-2.8l.1-.1a1.7 1.7 0 00.3-1.8 1.7 1.7 0 00-1.5-1H3a2 2 0 110-4h.1a1.7 1.7 0 001.5-1.1 1.7 1.7 0 00-.3-1.8l-.1-.1a2 2 0 112.8-2.8l.1.1a1.7 1.7 0 001.8.3H9a1.7 1.7 0 001-1.5V3a2 2 0 114 0v.1a1.7 1.7 0 001 1.5 1.7 1.7 0 001.8-.3l.1-.1a2 2 0 112.8 2.8l-.1.1a1.7 1.7 0 00-.3 1.8V9a1.7 1.7 0 001.5 1H21a2 2 0 110 4h-.1a1.7 1.7 0 00-1.5 1z" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 24 24" className="h-4 w-4" {...common}>
          <circle cx="12" cy="12" r="4" />
        </svg>
      );
  }
}