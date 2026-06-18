import type { Project, Task } from "@/lib/db/helpers";

export type { Project, Task };

/** Priority as it lives on the wire / DB. */
export type Priority = "low" | "medium" | "high";
export const PRIORITIES: Priority[] = ["low", "medium", "high"];

/** Status as it lives on the wire / DB. */
export type Status = "todo" | "in_progress" | "done";
export const STATUSES: Status[] = ["todo", "in_progress", "done"];

export const PRIORITY_LABELS: Record<Priority, string> = {
  low: "Low",
  medium: "Medium",
  high: "High"};

export const STATUS_LABELS: Record<Status, string> = {
  todo: "To do",
  in_progress: "In progress",
  done: "Done"};

/** A project joined with its task counts. */
export type ProjectWithCounts = Project & {
  openTaskCount?: number;
  totalTaskCount?: number;
};

/** Strip nullables + normalize the JSON wire response into a Task. */
export function normalizeTask(row: Partial<Task> | undefined | null): Task | null {
  if (!row || !row.id) return null;
  return {
    id: row.id,
    projectId: row.projectId ?? "",
    userId: row.userId ?? "",
    title: row.title ?? "",
    description: row.description ?? null,
    notes: row.notes ?? null,
    priority: (row.priority ?? "medium") as Priority,
    status: (row.status ?? "todo") as Status,
    category: row.category ?? null,
    dueDate: row.dueDate ?? null,
    completedAt: row.completedAt ?? null,
    createdAt: row.createdAt ?? new Date()};
}

export function normalizeProject(row: Partial<Project> | undefined | null): Project | null {
  if (!row || !row.id) return null;
  return {
    id: row.id,
    name: row.name ?? "Untitled",
    description: row.description ?? null,
    color: row.color ?? "#FF5A1F",
    status: row.status ?? "active",
    createdAt: row.createdAt ?? new Date(),
    userId: row.userId ?? ""};
}

/** YYYY-MM-DD for today, in the user's local timezone. */
export function todayIso(): string {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

/** A YYYY-MM-DD string -> "Fri, Mar 14". */
export function formatDueDate(iso: string | null | undefined): string {
  if (!iso) return "No date";
  // Parse YYYY-MM-DD as a local date (avoid the UTC shift that new Date() applies).
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  const d = m ? new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3])) : new Date(iso);
  if (Number.isNaN(d.getTime())) return "No date";
  return d.toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" });
}

/** Days offset from today. Negative = overdue. */
export function daysFromToday(iso: string | null | undefined): number | null {
  if (!iso) return null;
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!m) return null;
  const target = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  target.setHours(0, 0, 0, 0);
  return Math.round((target.getTime() - today.getTime()) / 86400000);
}

export function relativeDue(iso: string | null | undefined): string {
  const d = daysFromToday(iso);
  if (d === null) return "No date";
  if (d === 0) return "Today";
  if (d === 1) return "Tomorrow";
  if (d === -1) return "Yesterday";
  if (d < 0) return `${-d} days overdue`;
  if (d < 7) return `In ${d} days`;
  return formatDueDate(iso);
}

export function priorityTone(p: Priority | string | undefined): string {
  switch (p) {
    case "high":
      return "bg-[color:var(--design-tertiary)] text-[color:var(--design-tertiary-foreground)]";
    case "low":
      return "bg-secondary text-secondary-foreground";
    case "medium":
    default:
      return "bg-secondary text-secondary-foreground";
  }
}

export function statusTone(s: Status | string | undefined): string {
  switch (s) {
    case "done":
      return "bg-primary text-primary-foreground";
    case "in_progress":
      return "bg-secondary text-secondary-foreground";
    case "todo":
    default:
      return "bg-background text-foreground border border-border";
  }
}

/** Read a JSON fetch safely - throw a real error on non-2xx. */
export async function fetchJson<T>(
  url: string,
  init?: RequestInit,
): Promise<T> {
  const res = await fetch(url, init);
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    let msg = text;
    try {
      const parsed = JSON.parse(text);
      msg = (parsed as { error?: string }).error ?? text;
    } catch {
      /* keep text */
    }
    throw new Error(msg || `HTTP ${res.status}`);
  }
  return (await res.json()) as T;
}

/** `ProjectWithCounts` derived from raw list payload. */
export type ProjectsListResponse = {
  items?: Project[];
  projects?: (Project & {
    openTaskCount?: number;
    totalTaskCount?: number;
  })[];
  total?: number;
};

export type TasksListResponse = {
  items?: Task[];
  tasks?: Task[];
  total?: number;
};