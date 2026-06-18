"use client";

import { useEffect, useMemo, useState } from "react";
import { listProjectsAction } from "@/lib/actions/projects";
import { listTasksAction } from "@/lib/actions/tasks";
import type { Project, Task } from "@/lib/db/helpers";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue} from "@/components/ui/select";
import { TaskRow } from "@/components/task-row";
import { ProjectDialog } from "@/components/project-dialog";
import { TaskDialog } from "@/components/task-dialog";
import { NumberTicker } from "@/components/registry/magicui/number-ticker";
import { PRIORITIES, PRIORITY_LABELS, STATUSES, STATUS_LABELS, type Priority, type Status } from "@/lib/client/types";
import { cn } from "@/lib/utils";

type Sort = "due" | "priority" | "created";

export default function TasksPage() {
  const [loading, setLoading] = useState(true);
  const [projects, setProjects] = useState<Project[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [query, setQuery] = useState("");
  const [projectFilter, setProjectFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<"all" | Status>("all");
  const [priorityFilter, setPriorityFilter] = useState<"all" | Priority>("all");
  const [sort, setSort] = useState<Sort>("due");
  const [taskDialogOpen, setTaskDialogOpen] = useState(false);
  const [projectDialogOpen, setProjectDialogOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);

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

  const filtered = useMemo(() => {
    const q = (query.trim() ?? "").toLowerCase();
    const out = tasks.filter((t) => {
      if (projectFilter !== "all" && t.projectId !== projectFilter) return false;
      if (statusFilter !== "all" && t.status !== statusFilter) return false;
      if (priorityFilter !== "all" && t.priority !== priorityFilter) return false;
      if (q) {
        const haystack = `${t.title} ${t.description ?? ""}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
    out.sort((a, b) => {
      if (sort === "due") {
        const ad = a.dueDate ?? "9999-99-99";
        const bd = b.dueDate ?? "9999-99-99";
        return ad.localeCompare(bd);
      }
      if (sort === "priority") {
        const order: Record<string, number> = { high: 0, medium: 1, low: 2 };
        return (order[a.priority ?? "medium"] ?? 9) - (order[b.priority ?? "medium"] ?? 9);
      }
      // created
      const ac = a.createdAt ? new Date(a.createdAt).getTime() : 0;
      const bc = b.createdAt ? new Date(b.createdAt).getTime() : 0;
      return bc - ac;
    });
    return out;
  }, [tasks, projectFilter, statusFilter, priorityFilter, sort, query]);

  const counts = useMemo(() => {
    const total = tasks.length;
    const open = tasks.filter((t) => t.status !== "done").length;
    const high = tasks.filter((t) => t.priority === "high" && t.status !== "done").length;
    return { total, open, high };
  }, [tasks]);

  return (
    <div className="mx-auto w-full max-w-[var(--design-container)] space-y-10">
      <header className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground">All work</p>
          <h1 className="mt-2 font-display text-4xl font-bold tracking-tight text-foreground">Tasks</h1>
          <p className="mt-2 max-w-md text-sm text-muted-foreground">
            Every task across every project. Filter, sort, and click into a project from any row.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline" onClick={() => setProjectDialogOpen(true)}>
            New project
          </Button>
          <Button onClick={() => setTaskDialogOpen(true)} disabled={projects.length === 0} data-testid="add-task-header">
            Add a task
          </Button>
        </div>
      </header>

      {/* STATS */}
      <section className="grid grid-cols-3 gap-3">
        <MiniStat label="Total" value={counts.total} loading={loading} />
        <MiniStat label="Open" value={counts.open} loading={loading} accent />
        <MiniStat label="High priority" value={counts.high} loading={loading} />
      </section>

      {/* FILTER BAR */}
      <section className="space-y-3 rounded-lg border border-border bg-card p-4">
        <div className="grid gap-3 sm:grid-cols-[1fr_auto_auto_auto_auto]">
          <Input
            type="search"
            placeholder="Search tasks"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            data-testid="task-search"
          />
          <Select value={projectFilter} onValueChange={setProjectFilter}>
            <SelectTrigger className="w-[160px]" data-testid="filter-project">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All projects</SelectItem>
              {projects.map((p) => (
                <SelectItem key={p.id} value={p.id}>
                  {p.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={statusFilter} onValueChange={(v) => setStatusFilter(v as typeof statusFilter)}>
            <SelectTrigger className="w-[140px]" data-testid="filter-status">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All statuses</SelectItem>
              {STATUSES.map((s) => (
                <SelectItem key={s} value={s}>
                  {STATUS_LABELS[s]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={priorityFilter} onValueChange={(v) => setPriorityFilter(v as typeof priorityFilter)}>
            <SelectTrigger className="w-[140px]" data-testid="filter-priority">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All priorities</SelectItem>
              {PRIORITIES.map((p) => (
                <SelectItem key={p} value={p}>
                  {PRIORITY_LABELS[p]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={sort} onValueChange={(v) => setSort(v as Sort)}>
            <SelectTrigger className="w-[140px]" data-testid="sort">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="due">Sort by due date</SelectItem>
              <SelectItem value="priority">Sort by priority</SelectItem>
              <SelectItem value="created">Sort by created</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </section>

      {/* LIST */}
      {loading ? (
        <div className="space-y-2">
          {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-16 w-full rounded-md" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-md border border-dashed border-border bg-card/30 p-10 text-center" data-testid="tasks-empty">
          <p className="font-display text-xl font-medium text-foreground">
            {tasks.length === 0 ? "Nothing here yet." : "Nothing matches those filters."}
          </p>
          <p className="mx-auto mt-2 max-w-sm text-sm text-muted-foreground">
            {tasks.length === 0
              ? projects.length === 0
                ? "Start a project, then add tasks to it."
                : "Add the first task to give the list a heartbeat."
              : "Try clearing a filter or two."}
          </p>
          <Button className="mt-5" onClick={() => setTaskDialogOpen(true)} disabled={projects.length === 0}>
            Add a task
          </Button>
        </div>
      ) : (
        <ul className="space-y-2" data-testid="tasks-list">
          {filtered.map((t) => (
            <li key={t.id}>
              <TaskRow
                task={t}
                project={projectById.get(t.projectId) ?? null}
                showProject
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

function MiniStat({ label, value, loading, accent }: { label: string; value: number; loading: boolean; accent?: boolean }) {
  return (
    <div
      className={cn(
        "rounded-md border p-4",
        accent ? "border-[color-mix(in_srgb,var(--design-accent)_40%,transparent)] bg-card" : "border-border bg-card",
      )}
      data-testid={`tasks-stat-${label.toLowerCase().replace(/\s+/g, "-")}`}
    >
      <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">{label}</p>
      <div className="mt-1">
        {loading ? (
          <Skeleton className="h-7 w-12" />
        ) : (
          <NumberTicker value={value} className="font-display text-2xl font-semibold tabular-nums text-foreground" />
        )}
      </div>
    </div>
  );
}