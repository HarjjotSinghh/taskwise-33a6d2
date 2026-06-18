"use client";

import { useState, useTransition } from "react";
import { motion } from "framer-motion";
import { relativeDue, daysFromToday, priorityTone, statusTone, PRIORITY_LABELS, STATUS_LABELS, type Priority, type Status } from "@/lib/client/types";
import { cn } from "@/lib/utils";
import { updateTaskAction, deleteTaskAction } from "@/lib/actions/tasks";
import type { Task, Project } from "@/lib/db/helpers";

export type TaskRowProps = {
  task: Task;
  project?: Project | null;
  /** Show project name column on multi-project views. */
  showProject?: boolean;
  onChange?: (task: Task) => void;
  onDelete?: (id: string) => void;
  onEdit?: (task: Task) => void;
};

export function TaskRow({
  task,
  project,
  showProject = false,
  onChange,
  onDelete,
  onEdit}: TaskRowProps) {
  const [, startTransition] = useTransition();
  const [busy, setBusy] = useState<"toggle" | "delete" | null>(null);

  const isDone = task.status === "done";
  const overdue =
    !isDone && (daysFromToday(task.dueDate) ?? 0) < 0;

  function toggleComplete() {
    if (busy) return;
    setBusy("toggle");
    const nextStatus: Status = isDone ? "todo" : "done";
    startTransition(async () => {
      const res = await updateTaskAction(task.id, { status: nextStatus });
      setBusy(null);
      if (res.ok) {
        onChange?.(res.data as Task);
      }
    });
  }

  function remove() {
    if (busy) return;
    setBusy("delete");
    startTransition(async () => {
      const res = await deleteTaskAction(task.id);
      setBusy(null);
      if (res.ok) {
        onDelete?.(task.id);
      }
    });
  }

  return (
    <div
      className={cn(
        "group relative flex items-start gap-3 rounded-md border border-border bg-card px-3 py-3 transition-colors",
        "hover:border-foreground/20",
        isDone && "opacity-70",
      )}
      data-testid={`task-row-${task.id}`}
    >
      <button
        type="button"
        onClick={toggleComplete}
        disabled={busy !== null}
        aria-label={isDone ? "Mark task as not done" : "Mark task as done"}
        aria-pressed={isDone}
        className={cn(
          "mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 transition-colors",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card",
          isDone
            ? "border-primary bg-primary text-primary-foreground"
            : "border-muted-foreground/40 bg-background text-transparent hover:border-foreground",
        )}
        data-testid={`task-toggle-${task.id}`}
      >
        <svg
          viewBox="0 0 24 24"
          className="h-3.5 w-3.5"
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <motion.path
            d="M5 12.5l4.2 4.2L19 7"
            initial={false}
            animate={{ pathLength: isDone ? 1 : 0 }}
            transition={{ duration: 0.45, ease: [0.34, 1.4, 0.5, 1] }}
          />
        </svg>
      </button>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-baseline gap-2">
          <p
            className={cn(
              "font-display text-base font-medium leading-tight text-foreground",
              isDone && "text-muted-foreground line-through",
            )}
          >
            {task.title}
          </p>
          {showProject && project && (
            <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
              <span
                aria-hidden="true"
                className="inline-block h-2 w-2 rounded-full"
                style={{ backgroundColor: project.color }}
              />
              {project.name}
            </span>
          )}
        </div>

        {task.description && (
          <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
            {task.description}
          </p>
        )}

        <div className="mt-2 flex flex-wrap items-center gap-1.5 text-xs">
          <span
            className={cn(
              "rounded-full px-2 py-0.5 font-medium",
              priorityTone(task.priority as Priority),
            )}
          >
            {PRIORITY_LABELS[task.priority as Priority] ?? task.priority}
          </span>
          <span
            className={cn(
              "rounded-full px-2 py-0.5 font-medium",
              statusTone(task.status as Status),
            )}
          >
            {STATUS_LABELS[task.status as Status] ?? task.status}
          </span>
          <span
            className={cn(
              "font-mono tabular-nums",
              overdue
                ? "text-destructive"
                : daysFromToday(task.dueDate) === 0
                  ? "text-foreground"
                  : "text-muted-foreground",
            )}
          >
            {relativeDue(task.dueDate)}
          </span>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100 focus-within:opacity-100">
        {onEdit && (
          <button
            type="button"
            onClick={() => onEdit(task)}
            aria-label="Edit task"
            className="rounded-md border border-border bg-background px-2 py-1 text-xs font-medium text-foreground hover:bg-secondary"
            data-testid={`task-edit-${task.id}`}
          >
            Edit
          </button>
        )}
        <button
          type="button"
          onClick={remove}
          disabled={busy === "delete"}
          aria-label="Delete task"
          className="rounded-md border border-border bg-background px-2 py-1 text-xs font-medium text-muted-foreground hover:border-destructive/40 hover:text-destructive disabled:opacity-60"
          data-testid={`task-delete-${task.id}`}
        >
          {busy === "delete" ? "…" : "Delete"}
        </button>
      </div>
    </div>
  );
}