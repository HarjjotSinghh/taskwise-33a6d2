"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { listProjectsAction } from "@/lib/actions/projects";
import { listTasksAction } from "@/lib/actions/tasks";
import type { Project, Task } from "@/lib/db/helpers";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { TaskRow } from "@/components/task-row";
import { ProjectDialog } from "@/components/project-dialog";
import { TaskDialog } from "@/components/task-dialog";
import { InlineCheck, SignatureCheck } from "@/components/signature-check";
import { NumberTicker } from "@/components/registry/magicui/number-ticker";
import { daysFromToday, todayIso } from "@/lib/client/types";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

export default function TodayPage() {
  const [loading, setLoading] = useState(true);
  const [projects, setProjects] = useState<Project[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [projectDialogOpen, setProjectDialogOpen] = useState(false);
  const [taskDialogOpen, setTaskDialogOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  // Hydration-safe date label.
  const [todayLabel, setTodayLabel] = useState<string>("");

  useEffect(() => {
    setTodayLabel(
      new Date().toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" }),
    );
  }, []);

  async function load() {
    setLoading(true);
    const [pRes, tRes] = await Promise.all([listProjectsAction({}), listTasksAction({})]);
    setProjects((pRes.ok ? pRes.data.items : []) as Project[]);
    setTasks((tRes.ok ? tRes.data.items : []) as Task[]);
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

  // Tasks due today OR overdue, not done.
  const todayList = useMemo(() => {
    const today = todayIso();
    return tasks.filter((t) => t.status !== "done" && t.dueDate && t.dueDate <= today);
  }, [tasks]);

  // Group by project, then sort each group by due asc.
  const grouped = useMemo(() => {
    const m = new Map<string, Task[]>();
    for (const t of todayList) {
      const arr = m.get(t.projectId) ?? [];
      arr.push(t);
      m.set(t.projectId, arr);
    }
    for (const arr of m.values()) arr.sort((a, b) => (a.dueDate ?? "").localeCompare(b.dueDate ?? ""));
    // Sort groups: projects with overdue first
    const entries = Array.from(m.entries());
    entries.sort(([pidA], [pidB]) => {
      const projectA = projectById.get(pidA);
      const projectB = projectById.get(pidB);
      return (projectA?.name ?? "").localeCompare(projectB?.name ?? "");
    });
    return entries;
  }, [todayList, projectById]);

  const overdueCount = useMemo(
    () => todayList.filter((t) => (daysFromToday(t.dueDate) ?? 0) < 0).length,
    [todayList],
  );
  const todayCount = useMemo(
    () => todayList.filter((t) => daysFromToday(t.dueDate) === 0).length,
    [todayList],
  );

  const allClear = !loading && todayList.length === 0;

  return (
    <div className="mx-auto w-full max-w-[var(--design-container)] space-y-10">
      <header className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground">
            {todayLabel || "Today"}
          </p>
          <h1 className="mt-2 font-display text-4xl font-bold tracking-tight text-foreground md:text-5xl">
            Today
          </h1>
          <p className="mt-2 max-w-md text-sm text-muted-foreground">
            Everything due today and anything that slipped. Grouped by project.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline" onClick={() => setProjectDialogOpen(true)}>
            New project
          </Button>
          <Button onClick={() => setTaskDialogOpen(true)} disabled={projects.length === 0} data-testid="today-add-task">
            Add a task
          </Button>
        </div>
      </header>

      {/* SUMMARY STRIP */}
      <section className="grid grid-cols-3 gap-3" aria-label="Today summary">
        <SummaryTile label="Due today" value={todayCount} loading={loading} accent />
        <SummaryTile label="Overdue" value={overdueCount} loading={loading} accent={overdueCount > 0} />
        <SummaryTile label="Total open" value={todayList.length} loading={loading} />
      </section>

      {/* SIGNATURE MOMENT */}
      {allClear && (
        <motion.section
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="relative overflow-hidden rounded-xl border border-border bg-card px-6 py-14 text-center md:py-20"
          data-testid="today-clear"
        >
          <div className="flex justify-center">
            <SignatureCheck size={120} />
          </div>
          <h2 className="mt-6 font-display text-3xl font-semibold text-foreground">
            Today is yours.
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
            Nothing pressing. Pull work forward from upcoming, or step away from the desk entirely.
          </p>
          <Button asChild className="mt-6" variant="outline">
            <Link href="/app/tasks">Browse all tasks</Link>
          </Button>
        </motion.section>
      )}

      {/* GROUPS */}
      {loading ? (
        <div className="space-y-4">
          {[0, 1].map((i) => (
            <Skeleton key={i} className="h-32 w-full rounded-md" />
          ))}
        </div>
      ) : grouped.length === 0 && !allClear ? (
        <div className="rounded-md border border-dashed border-border bg-card/30 p-10 text-center" data-testid="today-empty">
          <p className="font-display text-xl font-medium text-foreground">No work yet.</p>
          <p className="mx-auto mt-2 max-w-sm text-sm text-muted-foreground">
            Add a task with a date to see it here.
          </p>
          <Button className="mt-5" onClick={() => setTaskDialogOpen(true)} disabled={projects.length === 0}>
            Add a task
          </Button>
        </div>
      ) : (
        <div className="space-y-8" data-testid="today-groups">
          {grouped.map(([projectId, group]) => {
            const project = projectById.get(projectId);
            const overdueInGroup = group.filter((t) => (daysFromToday(t.dueDate) ?? 0) < 0).length;
            return (
              <section key={projectId} className="space-y-3">
                <div className="flex items-baseline justify-between border-b border-border pb-2">
                  <Link
                    href={project ? `/app/projects/${project.id}` : "#"}
                    className="group flex items-center gap-2 hover:opacity-80"
                  >
                    {project && (
                      <span
                        aria-hidden="true"
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: project.color }}
                      />
                    )}
                    <h2 className="font-display text-2xl font-semibold text-foreground">
                      {project?.name ?? "Unassigned"}
                    </h2>
                    <span className="font-mono text-xs uppercase tracking-[0.16em] text-muted-foreground">
                      {group.length} {group.length === 1 ? "task" : "tasks"}
                    </span>
                  </Link>
                  {overdueInGroup > 0 && (
                    <span className="font-mono text-xs uppercase tracking-[0.18em] text-destructive">
                      {overdueInGroup} overdue
                    </span>
                  )}
                </div>
                <ul className="space-y-2">
                  {group.map((t) => (
                    <li key={t.id}>
                      <TaskRow
                        task={t}
                        project={project ?? null}
                        onChange={(updated) => {
                          setTasks((prev) => prev.map((x) => (x.id === updated.id ? updated : x)));
                        }}
                        onDelete={(deletedId) => setTasks((prev) => prev.filter((x) => x.id !== deletedId))}
                        onEdit={(t) => {
                          setEditingTask(t);
                          setTaskDialogOpen(true);
                        }}
                      />
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
        </div>
      )}

      <ProjectDialog
        open={projectDialogOpen}
        onOpenChange={setProjectDialogOpen}
        onCreated={() => load()}
      />
      <TaskDialog
        open={taskDialogOpen}
        onOpenChange={(o) => {
          setTaskDialogOpen(o);
          if (!o) setEditingTask(null);
        }}
        projects={projects}
        task={editingTask}
        onSaved={(saved) => {
          setTasks((prev) => {
            const idx = prev.findIndex((x) => x.id === saved.id);
            if (idx >= 0) {
              const next = [...prev];
              next[idx] = saved;
              return next;
            }
            return [...prev, saved];
          });
          setEditingTask(null);
        }}
      />
    </div>
  );
}

function SummaryTile({
  label,
  value,
  loading,
  accent}: {
  label: string;
  value: number;
  loading: boolean;
  accent?: boolean;
}) {
  return (
    <div
      className={cn(
        "rounded-md border bg-card p-5",
        accent ? "border-[color-mix(in_srgb,var(--design-accent)_40%,transparent)]" : "border-border",
      )}
      data-testid={`today-stat-${label.toLowerCase().replace(/\s+/g, "-")}`}
    >
      <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">{label}</p>
      <div className="mt-2">
        {loading ? (
          <Skeleton className="h-8 w-14" />
        ) : (
          <NumberTicker
            value={value}
            className="font-display text-3xl font-semibold tabular-nums text-foreground"
          />
        )}
      </div>
    </div>
  );
}