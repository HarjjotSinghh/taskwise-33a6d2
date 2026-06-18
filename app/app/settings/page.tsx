"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { signOut, useSession } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { listProjectsAction } from "@/lib/actions/projects";
import { listTasksAction } from "@/lib/actions/tasks";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { motion } from "framer-motion";

export default function SettingsPage() {
  const router = useRouter();
  const { data: session } = useSession();
  const [signingOut, setSigningOut] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [exportMsg, setExportMsg] = useState<string | null>(null);
  const [counts, setCounts] = useState<{ projects: number; tasks: number; open: number } | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      const [pRes, tRes] = await Promise.all([listProjectsAction({}), listTasksAction({})]);
      if (cancelled) return;
      const projects = pRes.ok ? pRes.data.items : [];
      const tasks = tRes.ok ? tRes.data.items : [];
      setCounts({
        projects: projects.length,
        tasks: tasks.length,
        open: tasks.filter((t) => t.status !== "done").length});
    }
    load();
    return () => {
      cancelled = true;
    };
  }, []);

  async function onSignOut() {
    setSigningOut(true);
    await signOut();
    router.push("/login");
    router.refresh();
  }

  async function onExport() {
    setExporting(true);
    setExportMsg(null);
    try {
      const [pRes, tRes] = await Promise.all([listProjectsAction({}), listTasksAction({})]);
      const payload = {
        exportedAt: new Date().toISOString(),
        account: { email: session?.user?.email ?? null, name: session?.user?.name ?? null },
        projects: pRes.ok ? pRes.data.items : [],
        tasks: tRes.ok ? tRes.data.items : []};
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      const stamp = new Date().toISOString().slice(0, 10);
      a.download = `taskwise-export-${stamp}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      setExportMsg(`Exported ${payload?.projects?.length} projects and ${payload?.tasks?.length} tasks.`);
    } catch (err) {
      setExportMsg(err instanceof Error ? err.message : "Export failed");
    } finally {
      setExporting(false);
    }
  }

  return (
    <div className="mx-auto w-full max-w-[var(--design-container)] space-y-10">
      <header>
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground">You</p>
        <h1 className="mt-2 font-display text-4xl font-bold tracking-tight text-foreground">Settings</h1>
        <p className="mt-2 max-w-md text-sm text-muted-foreground">
          Account, theme, and your data. Nothing here ever leaves the workspace.
        </p>
      </header>

      {/* ACCOUNT */}
      <section className="rounded-lg border border-border bg-card p-6">
        <h2 className="font-display text-xl font-semibold text-foreground">Account</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <Field label="Name">
            {session ? (
              <span className="text-foreground">{session.user?.name ?? "—"}</span>
            ) : (
              <Skeleton className="h-5 w-32" />
            )}
          </Field>
          <Field label="Email">
            {session ? (
              <span className="text-foreground" data-testid="account-email">
                {session.user?.email ?? "—"}
              </span>
            ) : (
              <Skeleton className="h-5 w-48" />
            )}
          </Field>
        </div>
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <Button
            variant="destructive"
            onClick={onSignOut}
            disabled={signingOut}
            data-testid="signout-button"
          >
            {signingOut ? "Signing out…" : "Sign out"}
          </Button>
          <p className="text-xs text-muted-foreground">
            You'll be returned to the sign-in screen.
          </p>
        </div>
      </section>

      {/* APPEARANCE */}
      <section className="rounded-lg border border-border bg-card p-6">
        <h2 className="font-display text-xl font-semibold text-foreground">Appearance</h2>
        <p className="mt-2 max-w-md text-sm text-muted-foreground">
          Pick the room you're working in. Dark for late hours, light for the day desk.
        </p>
        <div className="mt-5 flex items-center gap-4">
          <ThemeToggle variant="pill" />
          <span className="text-xs text-muted-foreground">
            Switches with the system by default.
          </span>
        </div>
      </section>

      {/* DATA */}
      <section className="rounded-lg border border-border bg-card p-6">
        <h2 className="font-display text-xl font-semibold text-foreground">Your data</h2>
        <p className="mt-2 max-w-md text-sm text-muted-foreground">
          Download a JSON snapshot of your projects and tasks. Keep one for your records; nothing else needs it.
        </p>

        {counts ? (
          <div className="mt-5 grid grid-cols-3 gap-3" aria-label="Data summary">
            <DataPill label="Projects" value={counts.projects} />
            <DataPill label="Tasks" value={counts.tasks} />
            <DataPill label="Open" value={counts.open} />
          </div>
        ) : (
          <div className="mt-5 flex gap-3">
            <Skeleton className="h-16 w-24" />
            <Skeleton className="h-16 w-24" />
            <Skeleton className="h-16 w-24" />
          </div>
        )}

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <Button onClick={onExport} disabled={exporting} data-testid="export-data">
            {exporting ? "Preparing…" : "Export my data"}
          </Button>
          {exportMsg && (
            <motion.p
              initial={{ opacity: 0, x: -4 }}
              animate={{ opacity: 1, x: 0 }}
              className="text-xs text-muted-foreground"
              data-testid="export-msg"
            >
              {exportMsg}
            </motion.p>
          )}
        </div>
      </section>

      <footer className="border-t border-border pt-6 text-center font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
        Taskwise · a calm workspace
      </footer>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">{label}</p>
      <div className="mt-1 text-sm">{children}</div>
    </div>
  );
}

function DataPill({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-md border border-border bg-background p-3">
      <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">{label}</p>
      <p className="mt-1 font-display text-2xl font-semibold tabular-nums text-foreground">{value}</p>
    </div>
  );
}