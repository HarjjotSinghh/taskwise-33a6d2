"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { listProjectsAction } from "@/lib/actions/projects";
import { listTasksAction } from "@/lib/actions/tasks";
import type { Project, Task } from "@/lib/db/helpers";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { ProjectDialog } from "@/components/project-dialog";
import { TaskDialog } from "@/components/task-dialog";
import { motion } from "framer-motion";
import { relativeDue } from "@/lib/client/types";
import { cn } from "@/lib/utils";

type ProjectWithCounts = Project & { openCount: number; totalCount: number; nextDue: string | null };

export default function ProjectsPage() {
  const [loading, setLoading] = useState(true);
  const [projects, setProjects] = useState<ProjectWithCounts[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<"all" | "active" | "archived">("all");
  const [projectDialogOpen, setProjectDialogOpen] = useState(false);
  const [taskDialogOpen, setTaskDialogOpen] = useState(false);

  async function load() {
    setLoading(true);
    const [pRes, tRes] = await Promise.all([listProjectsAction({}), listTasksAction({})]);
    const rawProjects = (pRes.ok ? pRes.data.items : []) as Project[];
    const rawTasks = (tRes.ok ? tRes.data.items : []) as Task[];

    const counts = new Map<string, { open: number; total: number; nextDue: string | null }>();
    for (const p of rawProjects) counts.set(p.id, { open: 0, total: 0, nextDue: null });
    for (const t of rawTasks) {
      const c = counts.get(t.projectId);
      if (!c) continue;
      c.total += 1;
      if (t.status !== "done") c.open += 1;
      if (t.status !== "done" && t.dueDate) {
        if (c.nextDue === null || t.dueDate < c.nextDue) c.nextDue = t.dueDate;
      }
    }
    const enriched: ProjectWithCounts[] = rawProjects.map((p) => {
      const c = counts.get(p.id) ?? { open: 0, total: 0, nextDue: null };
      return { ...p, openCount: c.open, totalCount: c.total, nextDue: c.nextDue };
    });
    setProjects(enriched);
    setTasks(rawTasks);
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  const filtered = useMemo(() => {
    const q = (query.trim() ?? "").toLowerCase();
    return projects.filter((p) => {
      if (filter === "active" && p.status === "archived") return false;
      if (filter === "archived" && p.status !== "archived") return false;
      if (q) {
        const haystack = `${p.name} ${p.description ?? ""}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [projects, query, filter]);

  return (
    <div className="mx-auto w-full max-w-[var(--design-container)] space-y-10">
      <header className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground">Library</p>
          <h1 className="mt-2 font-display text-4xl font-bold tracking-tight text-foreground">Projects</h1>
          <p className="mt-2 max-w-md text-sm text-muted-foreground">
            Each project holds its own tasks. Open one to see the work inside.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline" onClick={() => setTaskDialogOpen(true)} disabled={projects.length === 0}>
            New task
          </Button>
          <Button onClick={() => setProjectDialogOpen(true)} data-testid="new-project-header">
            New project
          </Button>
        </div>
      </header>

      {/* Filter row */}
      <div className="flex flex-wrap items-center gap-3 border-b border-border pb-4">
        <Input
          type="search"
          placeholder="Search projects"
          className="max-w-xs"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          data-testid="project-search"
        />
        <div className="ml-auto flex items-center gap-1">
          {(["all", "active", "archived"] as const).map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFilter(f)}
              className={cn(
                "rounded-full px-3 py-1.5 text-xs font-medium capitalize",
                filter === f
                  ? "bg-primary text-primary-foreground"
                  : "bg-secondary text-secondary-foreground hover:bg-secondary/70",
              )}
              data-testid={`filter-${f}`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {/* Grid */}
      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-44 w-full rounded-lg" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          isFiltered={projects.length > 0 && filtered.length === 0}
          onCreate={() => setProjectDialogOpen(true)}
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((p, i) => (
            <motion.div
              key={p.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1], delay: i * 0.04 }}
            >
              <Link
                href={`/app/projects/${p.id}`}
                className="group flex h-full flex-col rounded-lg border border-border bg-card p-5 transition-colors hover:border-foreground/30 text-[color:var(--design-ink)]"
                data-testid={`project-card-${p.id}`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <span
                      aria-hidden="true"
                      className="h-3 w-3 shrink-0 rounded-full"
                      style={{ backgroundColor: p.color }}
                    />
                    <h2 className="font-display text-xl font-semibold leading-tight text-foreground line-clamp-1">
                      {p.name}
                    </h2>
                  </div>
                  {p.status === "archived" && (
                    <span className="rounded-full bg-secondary px-2 py-0.5 font-mono text-[10px] uppercase tracking-wide text-muted-foreground">
                      archived
                    </span>
                  )}
                </div>
                {p.description && (
                  <p className="mt-3 line-clamp-2 text-sm text-muted-foreground">{p.description}</p>
                )}
                <div className="mt-auto pt-6">
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-secondary">
                    <motion.div
                      className="h-full rounded-full"
                      style={{ backgroundColor: p.color }}
                      initial={{ width: 0 }}
                      animate={{ width: `${p.totalCount === 0 ? 0 : ((p.totalCount - p.openCount) / p.totalCount) * 100}%` }}
                      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                    />
                  </div>
                  <div className="mt-3 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
                    <span>{p.openCount} open · {p.totalCount} total</span>
                    <span>{p.nextDue ? `Next: ${relativeDue(p.nextDue)}` : "No upcoming"}</span>
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      )}

      <ProjectDialog
        open={projectDialogOpen}
        onOpenChange={setProjectDialogOpen}
        onCreated={() => load()}
      />
      <TaskDialog
        open={taskDialogOpen}
        onOpenChange={setTaskDialogOpen}
        projects={projects}
        onSaved={() => load()}
      />
    </div>
  );
}

function EmptyState({ isFiltered, onCreate }: { isFiltered: boolean; onCreate: () => void }) {
  return (
    <div className="rounded-lg border border-dashed border-border bg-card/30 p-10 text-center" data-testid="projects-empty">
      <p className="font-display text-2xl font-semibold text-foreground">
        {isFiltered ? "Nothing matches that." : "No projects yet."}
      </p>
      <p className="mx-auto mt-2 max-w-sm text-sm text-muted-foreground">
        {isFiltered
          ? "Loosen the search or pick a different filter."
          : "Projects hold related tasks together. Start with one — you can always rename it later."}
      </p>
      {!isFiltered && (
        <Button className="mt-6" onClick={onCreate} data-testid="empty-new-project">
          New project
        </Button>
      )}
    </div>
  );
}