"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { listProjectsAction } from "@/lib/actions/projects";
import { listTasksAction } from "@/lib/actions/tasks";
import type { Project, Task } from "@/lib/db/helpers";
import { Button } from "@/components/ui/button";
import { TaskRow } from "@/components/task-row";
import { ProjectDialog } from "@/components/project-dialog";
import { TaskDialog } from "@/components/task-dialog";
import { NumberTicker } from "@/components/registry/magicui/number-ticker";
import { DotPattern } from "@/components/registry/magicui/dot-pattern";
import { AnimatedCircularProgressBar } from "@/components/registry/magicui/animated-circular-progress-bar";
import { ShimmerButton } from "@/components/registry/magicui/shimmer-button";
import { SignatureCheck, InlineCheck } from "@/components/signature-check";
import { Skeleton } from "@/components/ui/skeleton";
import { daysFromToday, relativeDue, todayIso } from "@/lib/client/types";
import { cn } from "@/lib/utils";

type ProjectWithTasks = Project & { openCount: number; totalCount: number };

export default function DashboardPage() {
  const [loading, setLoading] = useState(true);
  const [projects, setProjects] = useState<ProjectWithTasks[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [projectDialog, setProjectDialog] = useState(false);
  const [taskDialog, setTaskDialog] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  // Hydration-safe date label - server renders a stable placeholder.
  const [todayLabel, setTodayLabel] = useState<string>("");

  useEffect(() => {
    setTodayLabel(
      new Date().toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" }),
    );
  }, []);

  async function load() {
    setLoading(true);
    const [pRes, tRes] = await Promise.all([listProjectsAction({}), listTasksAction({})]);
    const rawProjects = (pRes.ok ? pRes.data.items : []) as Project[];
    const rawTasks = (tRes.ok ? tRes.data.items : []) as Task[];

    const counts = new Map<string, { open: number; total: number }>();
    for (const p of rawProjects) counts.set(p.id, { open: 0, total: 0 });
    for (const t of rawTasks) {
      const c = counts.get(t.projectId);
      if (!c) continue;
      c.total += 1;
      if (t.status !== "done") c.open += 1;
    }
    const enriched: ProjectWithTasks[] = rawProjects.map((p) => {
      const c = counts.get(p.id) ?? { open: 0, total: 0 };
      return { ...p, openCount: c.open, totalCount: c.total };
    });

    setProjects(enriched);
    setTasks(rawTasks);
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  const projectById = useMemo(() => {
    const m = new Map<string, Project>();
    for (const p of projects) m.set(p.id, p);
    return m;
  }, [projects]);

  const stats = useMemo(() => {
    const today = todayIso();
    const oneWeekAgo = new Date();
    oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
    const total = tasks.length;
    const open = tasks.filter((t) => t.status !== "done").length;
    const dueToday = tasks.filter((t) => t.status !== "done" && t.dueDate === today).length;
    const overdue = tasks.filter(
      (t) => t.status !== "done" && t.dueDate && (daysFromToday(t.dueDate) ?? 0) < 0,
    ).length;
    const completedThisWeek = tasks.filter((t) => {
      if (t.status !== "done" || !t.completedAt) return false;
      const c = new Date(t.completedAt);
      return c.getTime() >= oneWeekAgo.getTime();
    }).length;
    return { total, open, dueToday, overdue, completedThisWeek };
  }, [tasks]);

  // Today's list (due today OR overdue, not done), sorted by overdue-first then due.
  const todayList = useMemo(() => {
    const today = todayIso();
    return tasks
      .filter((t) => t.status !== "done" && t.dueDate && t.dueDate <= today)
      .sort((a, b) => (a.dueDate ?? "").localeCompare(b.dueDate ?? ""));
  }, [tasks]);

  // Upcoming (next 7 days), not done, not in today list.
  const upcoming = useMemo(() => {
    const today = todayIso();
    const horizon = new Date();
    horizon.setDate(horizon.getDate() + 7);
    const horizonIso = horizon.toISOString().slice(0, 10);
    return tasks
      .filter((t) => t.status !== "done" && t.dueDate && t.dueDate > today && t.dueDate <= horizonIso)
      .sort((a, b) => (a.dueDate ?? "").localeCompare(b.dueDate ?? ""))
      .slice(0, 4);
  }, [tasks]);

  // Recent activity (last 5 done tasks by completedAt desc)
  const recentlyCompleted = useMemo(() => {
    return tasks
      .filter((t) => t.status === "done" && t.completedAt)
      .sort((a, b) => {
        const aT = a.completedAt ? new Date(a.completedAt).getTime() : 0;
        const bT = b.completedAt ? new Date(b.completedAt).getTime() : 0;
        return bT - aT;
      })
      .slice(0, 5);
  }, [tasks]);

  // 14-day completion heatmap.
  const heatmap = useMemo(() => {
    const buckets = new Array(14).fill(0) as number[];
    const todayMs = new Date(todayIso()).getTime();
    for (const t of tasks) {
      if (t.status !== "done" || !t.completedAt) continue;
      const ms = new Date(t.completedAt).getTime();
      const diff = Math.floor((todayMs - ms) / 86400000);
      if (diff >= 0 && diff < 14) buckets[13 - diff] += 1;
    }
    const max = Math.max(1, ...buckets);
    return { buckets, max };
  }, [tasks]);

  const activeProjects = projects.filter((p) => p.status !== "archived").slice(0, 4);
  const allDone = stats.total > 0 && stats.open === 0;

  return (
    <div className="mx-auto w-full max-w-[var(--design-container)] space-y-12">
      {/* HERO / HEADER */}
      <section className="relative overflow-hidden rounded-xl border border-border bg-card px-6 py-10 md:px-10 md:py-14">
        <DotPattern className="text-foreground/[0.04] opacity-20" width={22} height={22} cr={1} />
        <div className="relative grid gap-8 md:grid-cols-[1fr_auto] md:items-center">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground">
              {todayLabel || "Today"}
            </p>
            <h1 className="mt-3 font-display text-4xl font-bold leading-tight text-foreground md:text-5xl">
              {allDone ? "Everything is in order." : "What needs you today?"}
            </h1>
            <p className="mt-3 max-w-xl text-sm text-muted-foreground md:text-base">
              {allDone
                ? "A rare quiet stretch. Start a new project, or look at what's coming this week."
                : stats.overdue > 0
                  ? `${stats.overdue} overdue. ${stats.dueToday} more due today. Pick one and move.`
                  : stats.dueToday > 0
                    ? `${stats.dueToday} due today. Open work below, or peek at what's next.`
                    : "Nothing due today. Open work and what's coming this week are below."}
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <ShimmerButton
                onClick={() => setTaskDialog(true)}
                data-testid="hero-add-task"
                borderRadius="2px"
                background="hsl(160 84% 39%)"
                shimmerColor="rgba(255,255,255,0.55)"
                shimmerDuration="2.6s"
                className="px-5 py-2.5 text-sm font-semibold tracking-wide text-primary-foreground"
              >
                {projects.length === 0 ? "Start your first task" : "Add a task"}
              </ShimmerButton>
              <Button variant="outline" onClick={() => setProjectDialog(true)} data-testid="hero-add-project">
                New project
              </Button>
            </div>
          </div>

          {allDone ? (
            <motion.div
              initial={{ scale: 0.6, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.7, ease: [0.34, 1.4, 0.5, 1] }}
              className="justify-self-center md:justify-self-end"
              data-testid="signature-complete"
            >
              <SignatureCheck size={140} />
            </motion.div>
          ) : (
            <div className="hidden md:block">
              <InlineCheck size={48} />
            </div>
          )}
        </div>
      </section>

      {/* STATS */}
      <section aria-label="Snapshot" className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <StatCard label="Open" value={stats.open} hint={`of ${stats.total} total`} accent={false} loading={loading} />
        <StatCard label="Due today" value={stats.dueToday} hint={stats.dueToday === 0 ? "nothing pressing" : "needs you today"} accent={stats.dueToday > 0} loading={loading} />
        <StatCard label="Overdue" value={stats.overdue} hint={stats.overdue === 0 ? "you're on it" : "carry from before"} accent={stats.overdue > 0} loading={loading} />
        <StatCard label="Done this week" value={stats.completedThisWeek} hint="last 7 days" accent={false} loading={loading} />
      </section>

      {/* HEATMAP */}
      <section className="rounded-xl border border-border bg-card p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="min-w-0">
            <h2 className="font-display text-xl font-semibold tracking-tight text-foreground">
              Two weeks of completed work
            </h2>
            <p className="mt-1 font-mono text-xs uppercase tracking-[0.18em] text-muted-foreground">
              {heatmap.buckets.reduce((a, b) => a + b, 0)} total
            </p>
          </div>
          <div
            className="flex items-center gap-4 rounded-md border border-border bg-background px-4 py-3"
            data-testid="weekly-ring"
          >
            <AnimatedCircularProgressBar
              value={stats.completedThisWeek}
              max={7}
              gaugePrimaryColor="#10B981"
              gaugeSecondaryColor="hsl(0 0% 90%)"
              className="h-16 w-16 text-base font-semibold tabular-nums text-foreground"
            />
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
                This week
              </p>
              <p className="font-display text-lg font-semibold tabular-nums text-foreground">
                {stats.completedThisWeek}
                <span className="ml-1 font-mono text-xs font-normal text-muted-foreground">
                  / 7 days
                </span>
              </p>
            </div>
          </div>
        </div>
        <div className="mt-5 flex items-end gap-2" data-testid="heatmap">
          {heatmap.buckets.map((count, i) => {
            const intensity = count / heatmap.max;
            const dayLabel = new Date();
            dayLabel.setDate(dayLabel.getDate() - (13 - i));
            return (
              <div key={i} className="flex flex-1 flex-col items-center gap-2">
                <div
                  aria-label={`${count} completed on ${dayLabel.toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" })}`}
                  className="h-10 w-full rounded-sm border border-border"
                  style={{
                    backgroundColor:
                      count === 0
                        ? "hsl(var(--muted))"
                        : `hsl(var(--primary) / ${0.25 + intensity * 0.7})`}}
                />
                <span className="font-mono text-[10px] uppercase tracking-wide text-muted-foreground">
                  {dayLabel.toLocaleDateString(undefined, { weekday: "short" }).slice(0, 1)}
                </span>
              </div>
            );
          })}
        </div>
        <div className="mt-3 flex items-center justify-between text-xs text-muted-foreground">
          <span className="font-mono">14 days ago</span>
          <div className="flex items-center gap-1">
            <span>Less</span>
            {[0, 0.25, 0.5, 0.75, 1].map((v) => (
              <span
                key={v}
                className="h-2.5 w-2.5 rounded-sm border border-border"
                style={{
                  backgroundColor: v === 0 ? "hsl(var(--muted))" : `hsl(var(--primary) / ${0.25 + v * 0.7})`}}
              />
            ))}
            <span>More</span>
          </div>
          <span className="font-mono">today</span>
        </div>
      </section>

      {/* TODAY + UPCOMING */}
      <section className="grid gap-6 md:grid-cols-3">
        <div className="md:col-span-2 space-y-4">
          <div className="flex items-baseline justify-between">
            <h2 className="font-display text-2xl font-semibold tracking-tight text-foreground">
              Today
            </h2>
            <Link
              href="/app/today"
              className="text-xs font-medium text-muted-foreground hover:text-foreground"
              data-testid="view-all-today"
            >
              View all →
            </Link>
          </div>

          {loading ? (
            <div className="space-y-2" data-testid="today-skeleton">
              {[0, 1, 2].map((i) => (
                <Skeleton key={i} className="h-16 w-full rounded-md" />
              ))}
            </div>
          ) : todayList.length === 0 ? (
            <EmptyToday onAddTask={() => setTaskDialog(true)} hasProjects={projects.length > 0} />
          ) : (
            <ul className="space-y-2" data-testid="today-list">
              {todayList.map((t) => (
                <li key={t.id}>
                  <TaskRow
                    task={t}
                    project={projectById.get(t.projectId) ?? null}
                    onChange={(updated) => {
                      setTasks((prev) => prev.map((x) => (x.id === updated.id ? updated : x)));
                    }}
                    onDelete={(id) => setTasks((prev) => prev.filter((x) => x.id !== id))}
                  />
                </li>
              ))}
            </ul>
          )}
        </div>

        <aside className="space-y-4">
          <h2 className="font-display text-2xl font-semibold tracking-tight text-foreground">
            Coming up
          </h2>
          {loading ? (
            <Skeleton className="h-32 w-full rounded-md" />
          ) : upcoming.length === 0 ? (
            <p className="rounded-md border border-dashed border-border p-4 text-sm text-muted-foreground">
              Nothing in the next seven days. A wide-open week.
            </p>
          ) : (
            <ul className="space-y-3" data-testid="upcoming-list">
              {upcoming.map((t) => (
                <li key={t.id} className="rounded-md border border-border bg-card p-3">
                  <p className="font-display text-base font-medium text-foreground">{t.title}</p>
                  <p className="mt-1 font-mono text-xs uppercase tracking-[0.16em] text-muted-foreground">
                    {relativeDue(t.dueDate)}
                  </p>
                </li>
              ))}
            </ul>
          )}

          {recentlyCompleted.length > 0 && (
            <div className="pt-2">
              <h3 className="font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground">
                Recently done
              </h3>
              <ul className="mt-3 space-y-2">
                {recentlyCompleted.map((t) => (
                  <li
                    key={t.id}
                    className="flex items-center gap-2 text-sm text-muted-foreground"
                  >
                    <InlineCheck size={14} />
                    <span className="line-through">{t.title}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </aside>
      </section>

      {/* ACTIVE PROJECTS */}
      <section className="space-y-4">
        <div className="flex items-baseline justify-between">
          <h2 className="font-display text-2xl font-semibold tracking-tight text-foreground">
            Active projects
          </h2>
          <Link
            href="/app/projects"
            className="text-xs font-medium text-muted-foreground hover:text-foreground"
            data-testid="view-all-projects"
          >
            All projects →
          </Link>
        </div>

        {loading ? (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {[0, 1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-28 w-full rounded-md" />
            ))}
          </div>
        ) : activeProjects.length === 0 ? (
          <div className="rounded-md border border-dashed border-border p-6 text-sm text-muted-foreground">
            <p className="font-display text-base font-medium text-foreground">No projects yet.</p>
            <p className="mt-1">A project holds related tasks. Start with one and add to it as you go.</p>
            <Button className="mt-4" onClick={() => setProjectDialog(true)}>
              Start a project
            </Button>
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {activeProjects.map((p) => (
              <Link
                key={p.id}
                href={`/app/projects/${p.id}`}
                className="group block rounded-md border border-border bg-card p-4 transition-colors hover:border-foreground/30 text-[color:var(--design-ink)]"
                data-testid={`project-card-${p.id}`}
              >
                <div className="flex items-center gap-2">
                  <span
                    aria-hidden="true"
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: p.color }}
                  />
                  <p className="font-display text-base font-semibold text-foreground line-clamp-1">
                    {p.name}
                  </p>
                </div>
                {p.description && (
                  <p className="mt-2 line-clamp-2 text-xs text-muted-foreground">{p.description}</p>
                )}
                <div className="mt-4 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
                  <span>{p.openCount} open</span>
                  <span>{p.totalCount} total</span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      <ProjectDialog
        open={projectDialog}
        onOpenChange={setProjectDialog}
        onCreated={() => load()}
      />
      <TaskDialog
        open={taskDialog}
        onOpenChange={setTaskDialog}
        projects={projects}
        onSaved={() => load()}
        task={editingTask}
      />
    </div>
  );
}

function StatCard({
  label,
  value,
  hint,
  accent,
  loading}: {
  label: string;
  value: number;
  hint: string;
  accent: boolean;
  loading: boolean;
}) {
  return (
    <div
      className={cn(
        "rounded-md border bg-card p-5",
        accent ? "border-[color-mix(in_srgb,var(--design-accent)_40%,transparent)]" : "border-border",
      )}
      data-testid={`stat-${label.toLowerCase().replace(/\s+/g, "-")}`}
    >
      <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">{label}</p>
      <div className="mt-2 flex items-baseline gap-2">
        {loading ? (
          <Skeleton className="h-9 w-16" />
        ) : (
          <NumberTicker
            value={value}
            className="font-display text-3xl font-semibold text-foreground tabular-nums"
          />
        )}
      </div>
      <p className="mt-2 text-xs text-muted-foreground">{hint}</p>
    </div>
  );
}

function EmptyToday({ onAddTask, hasProjects }: { onAddTask: () => void; hasProjects: boolean }) {
  return (
    <div className="rounded-md border border-dashed border-border bg-card/50 p-6" data-testid="empty-today">
      <p className="font-display text-lg font-medium text-foreground">A clear desk today.</p>
      <p className="mt-1 max-w-md text-sm text-muted-foreground">
        {hasProjects
          ? "Nothing due or overdue. Add a task, or take a breath."
          : "No projects yet, so no tasks can land on today. Start a project first."}
      </p>
      <div className="mt-4">
        <Button onClick={onAddTask} disabled={!hasProjects} data-testid="empty-add-task">
          Add a task
        </Button>
      </div>
    </div>
  );
}