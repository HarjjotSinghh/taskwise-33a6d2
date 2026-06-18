"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import { getProjectAction, updateProjectAction } from "@/lib/actions/projects";
import { listTasksAction, createTaskAction } from "@/lib/actions/tasks";
import type { Project, Task } from "@/lib/db/helpers";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue} from "@/components/ui/select";
import { TaskRow } from "@/components/task-row";
import { TaskDialog } from "@/components/task-dialog";
import { NumberTicker } from "@/components/registry/magicui/number-ticker";
import { STATUSES, STATUS_LABELS, type Status, relativeDue } from "@/lib/client/types";
import { cn } from "@/lib/utils";

export default function ProjectDetailPage() {
  const params = useParams<{ id: string }>();
  const id = params?.id;

  const [project, setProject] = useState<Project | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [filter, setFilter] = useState<"all" | Status>("all");
  const [editingMeta, setEditingMeta] = useState(false);
  const [editName, setEditName] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [savingMeta, setSavingMeta] = useState(false);
  const [taskDialogOpen, setTaskDialogOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);

  async function load() {
    if (!id) return;
    setLoading(true);
    const [pRes, tRes] = await Promise.all([getProjectAction(id), listTasksAction({})]);
    if (!pRes.ok) {
      setNotFound(true);
      setLoading(false);
      return;
    }
    setProject(pRes.data as Project);
    const raw = (tRes.ok ? tRes.data.items : []) as Task[];
    setTasks(raw.filter((t) => t.projectId === id));
    setLoading(false);
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const visible = useMemo(() => {
    if (filter === "all") return tasks;
    return tasks.filter((t) => t.status === filter);
  }, [tasks, filter]);

  const stats = useMemo(() => {
    const open = tasks.filter((t) => t.status !== "done").length;
    const done = tasks.length - open;
    const nextDue = tasks
      .filter((t) => t.status !== "done" && t.dueDate)
      .map((t) => t.dueDate as string)
      .sort()[0] ?? null;
    return { open, done, total: tasks.length, nextDue };
  }, [tasks]);

  async function quickAdd() {
    if (!id) return;
    const res = await createTaskAction({
      projectId: id,
      title: "Untitled task",
      priority: "medium",
      status: "todo"});
    if (res.ok) {
      const created = res.data as Task;
      setTasks((prev) => [...prev, created]);
      setEditingTask(created);
      setTaskDialogOpen(true);
    }
  }

  async function saveMeta() {
    if (!id) return;
    setSavingMeta(true);
    const res = await updateProjectAction(id, {
      name: editName.trim() || project?.name,
      description: editDescription.trim() || null});
    setSavingMeta(false);
    if (res.ok) {
      setProject(res.data as Project);
      setEditingMeta(false);
    }
  }

  if (notFound) {
    return (
      <div className="mx-auto max-w-md py-20 text-center" data-testid="project-not-found">
        <h1 className="font-display text-3xl font-bold text-foreground">Project not found</h1>
        <p className="mt-2 text-sm text-muted-foreground">It may have been deleted or never existed.</p>
        <Button asChild className="mt-6">
          <Link href="/app/projects">Back to projects</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-[var(--design-container)] space-y-10">
      <Link
        href="/app/projects"
        className="inline-flex items-center gap-1 font-mono text-xs uppercase tracking-[0.18em] text-muted-foreground hover:text-foreground"
      >
        ← Projects
      </Link>

      {loading || !project ? (
        <div className="space-y-4">
          <Skeleton className="h-12 w-64" />
          <Skeleton className="h-6 w-96" />
          <Skeleton className="h-40 w-full" />
        </div>
      ) : (
        <>
          {/* HEADER */}
          <header className="space-y-4 border-b border-border pb-8">
            <div className="flex items-start justify-between gap-6">
              <div className="min-w-0">
                <div className="flex items-center gap-3">
                  <span
                    aria-hidden="true"
                    className="h-4 w-4 rounded-full"
                    style={{ backgroundColor: project.color }}
                  />
                  <h1
                    className="font-display text-4xl font-bold tracking-tight text-foreground md:text-5xl"
                    data-testid="project-title"
                  >
                    {project.name}
                  </h1>
                </div>
                {project.description && (
                  <p className="mt-3 max-w-2xl text-sm text-muted-foreground md:text-base">
                    {project.description}
                  </p>
                )}
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <Button variant="outline" onClick={() => {
                  setEditName(project.name);
                  setEditDescription(project.description ?? "");
                  setEditingMeta(true);
                }}>
                  Edit details
                </Button>
                <Button onClick={() => setTaskDialogOpen(true)} data-testid="project-add-task">
                  New task
                </Button>
              </div>
            </div>

            {editingMeta && (
              <motion.div
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-3 rounded-lg border border-border bg-card p-4"
              >
                <div className="space-y-1.5">
                  <label htmlFor="editName" className="text-xs font-medium text-muted-foreground">
                    Name
                  </label>
                  <Input id="editName" value={editName} onChange={(e) => setEditName(e.target.value)} maxLength={80} />
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="editDesc" className="text-xs font-medium text-muted-foreground">
                    Description
                  </label>
                  <Textarea
                    id="editDesc"
                    value={editDescription}
                    onChange={(e) => setEditDescription(e.target.value)}
                    rows={3}
                    maxLength={500}
                  />
                </div>
                <div className="flex items-center gap-2">
                  <Button onClick={saveMeta} disabled={savingMeta} data-testid="save-meta">
                    {savingMeta ? "Saving…" : "Save"}
                  </Button>
                  <Button variant="ghost" onClick={() => setEditingMeta(false)} disabled={savingMeta}>
                    Cancel
                  </Button>
                </div>
              </motion.div>
            )}
          </header>

          {/* STATS */}
          <section className="grid grid-cols-3 gap-3" aria-label="Project stats">
            <StatPill label="Total" value={stats.total} loading={false} />
            <StatPill label="Open" value={stats.open} loading={false} accent />
            <StatPill label="Done" value={stats.done} loading={false} />
          </section>

          {/* NEXT DUE */}
          {stats.nextDue && (
            <div className="rounded-md border border-border bg-card px-4 py-3 text-sm">
              <span className="font-mono text-xs uppercase tracking-[0.18em] text-muted-foreground">
                Next deadline
              </span>{" "}
              <span className="text-foreground">{relativeDue(stats.nextDue)}</span>
            </div>
          )}

          {/* FILTERS + TASK LIST */}
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-2xl font-semibold text-foreground">Tasks</h2>
              <Select value={filter} onValueChange={(v) => setFilter(v as typeof filter)}>
                <SelectTrigger className="w-[160px]" data-testid="status-filter">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All</SelectItem>
                  {STATUSES.map((s) => (
                    <SelectItem key={s} value={s}>
                      {STATUS_LABELS[s]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {visible.length === 0 ? (
              <EmptyTasks
                filtered={filter !== "all" && tasks.length > 0}
                onAdd={() => setTaskDialogOpen(true)}
                onQuick={quickAdd}
              />
            ) : (
              <ul className="space-y-2" data-testid="project-task-list">
                {visible.map((t) => (
                  <li key={t.id}>
                    <TaskRow
                      task={t}
                      project={project}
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
          </section>
        </>
      )}

      <TaskDialog
        open={taskDialogOpen}
        onOpenChange={(o) => {
          setTaskDialogOpen(o);
          if (!o) setEditingTask(null);
        }}
        projects={project ? [project] : []}
        defaultProjectId={project?.id}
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

function StatPill({ label, value, loading, accent }: { label: string; value: number; loading: boolean; accent?: boolean }) {
  return (
    <div
      className={cn(
        "rounded-md border p-4",
        accent ? "border-[color-mix(in_srgb,var(--design-accent)_40%,transparent)] bg-card" : "border-border bg-card",
      )}
      data-testid={`stat-${label.toLowerCase()}`}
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

function EmptyTasks({
  filtered,
  onAdd,
  onQuick}: {
  filtered: boolean;
  onAdd: () => void;
  onQuick: () => void;
}) {
  return (
    <div className="rounded-md border border-dashed border-border bg-card/30 p-8 text-center" data-testid="project-tasks-empty">
      <p className="font-display text-xl font-medium text-foreground">
        {filtered ? "No tasks in that view." : "No tasks in this project yet."}
      </p>
      <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
        {filtered
          ? "Switch the filter to see the rest."
          : "A blank slate. Drop in a task to give the project its first move."}
      </p>
      {!filtered && (
        <div className="mt-5 flex justify-center gap-2">
          <Button onClick={onAdd} data-testid="empty-add-task">
            Add a task
          </Button>
          <Button variant="outline" onClick={onQuick}>
            Quick task
          </Button>
        </div>
      )}
    </div>
  );
}