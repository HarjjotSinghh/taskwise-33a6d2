"use client";

import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue} from "@/components/ui/select";
import { createTaskAction, updateTaskAction } from "@/lib/actions/tasks";
import type { Task, Project } from "@/lib/db/helpers";
import { PRIORITIES, PRIORITY_LABELS, STATUSES, STATUS_LABELS, todayIso, type Priority, type Status } from "@/lib/client/types";

export type TaskDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  projects: Project[];
  /** If set, dialog edits this task instead of creating one. */
  task?: Task | null;
  /** Pre-fill project when creating (e.g. "New task" from a project page). */
  defaultProjectId?: string;
  onSaved?: (task: Task) => void;
};

export function TaskDialog({
  open,
  onOpenChange,
  projects,
  task,
  defaultProjectId,
  onSaved}: TaskDialogProps) {
  const isEdit = Boolean(task);

  const [projectId, setProjectId] = useState<string>(task?.projectId ?? defaultProjectId ?? projects[0]?.id ?? "");
  const [title, setTitle] = useState(task?.title ?? "");
  const [description, setDescription] = useState(task?.description ?? "");
  const [dueDate, setDueDate] = useState<string>(task?.dueDate ?? "");
  const [priority, setPriority] = useState<Priority>((task?.priority as Priority) ?? "medium");
  const [status, setStatus] = useState<Status>((task?.status as Status) ?? "todo");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Re-sync local state when the dialog opens or the task changes.
  useEffect(() => {
    if (!open) return;
    setProjectId(task?.projectId ?? defaultProjectId ?? projects[0]?.id ?? "");
    setTitle(task?.title ?? "");
    setDescription(task?.description ?? "");
    setDueDate(task?.dueDate ?? "");
    setPriority((task?.priority as Priority) ?? "medium");
    setStatus((task?.status as Status) ?? "todo");
    setError(null);
  }, [open, task, defaultProjectId, projects]);

  function reset() {
    setTitle("");
    setDescription("");
    setDueDate("");
    setPriority("medium");
    setStatus("todo");
    setError(null);
    setProjectId(defaultProjectId ?? projects[0]?.id ?? "");
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!title.trim()) {
      setError("Title is required");
      return;
    }
    if (!projectId) {
      setError("Pick a project for this task");
      return;
    }
    setSubmitting(true);
    setError(null);

    const payload: Record<string, unknown> = {
      projectId,
      title: title.trim(),
      priority,
      status};
    const trimmedDesc = description.trim();
    if (trimmedDesc) payload.description = trimmedDesc;
    if (dueDate) payload.dueDate = dueDate;

    let res;
    if (isEdit && task) {
      res = await updateTaskAction(task.id, payload);
    } else {
      res = await createTaskAction(payload);
    }
    setSubmitting(false);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    const saved = res.data as Task;
    onSaved?.(saved);
    if (!isEdit) reset();
    onOpenChange(false);
  }

  const noProjects = projects.length === 0;

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) reset();
        onOpenChange(next);
      }}
    >
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="font-display text-xl">
            {isEdit ? "Edit task" : "Add a task"}
          </DialogTitle>
          <DialogDescription>
            {isEdit
              ? "Tighten the wording or shift the date. The checkmark will be ready when you are."
              : "A task lives inside a project. Pick one, give it a title, and add a date if it has one."}
          </DialogDescription>
        </DialogHeader>

        {noProjects ? (
          <div className="rounded-md border border-border bg-muted/40 p-4 text-sm text-muted-foreground">
            You need a project before you can add tasks. Create one from the Projects page.
          </div>
        ) : (
          <form onSubmit={onSubmit} className="space-y-4" data-testid="task-form">
            <div className="space-y-1.5">
              <Label htmlFor="taskTitle">Title</Label>
              <Input
                id="taskTitle"
                autoFocus
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Draft the launch announcement"
                maxLength={200}
                data-testid="task-title-input"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="task-project">Project</Label>
              <Select value={projectId} onValueChange={setProjectId}>
                <SelectTrigger id="task-project" className="w-full" data-testid="task-project-trigger">
                  <SelectValue placeholder="Pick a project" />
                </SelectTrigger>
                <SelectContent>
                  {projects.map((p) => (
                    <SelectItem key={p.id} value={p.id}>
                      {p.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="taskDescription">Notes</Label>
              <Textarea
                id="taskDescription"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Any extra detail. (optional)"
                rows={3}
                maxLength={2000}
                data-testid="task-description-input"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="space-y-1.5">
                <Label htmlFor="taskDue">Due date</Label>
                <Input
                  id="taskDue"
                  type="date"
                  value={dueDate}
                  min={todayIso()}
                  onChange={(e) => setDueDate(e.target.value)}
                  data-testid="task-due-input"
                />
              </div>
              <div className="space-y-1.5">
                <Label>Priority</Label>
                <Select value={priority} onValueChange={(v) => setPriority(v as Priority)}>
                  <SelectTrigger className="w-full" data-testid="task-priority-trigger">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {PRIORITIES.map((p) => (
                      <SelectItem key={p} value={p}>
                        {PRIORITY_LABELS[p]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>Status</Label>
                <Select value={status} onValueChange={(v) => setStatus(v as Status)}>
                  <SelectTrigger className="w-full" data-testid="task-status-trigger">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {STATUSES.map((s) => (
                      <SelectItem key={s} value={s}>
                        {STATUS_LABELS[s]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {error && (
              <div
                role="alert"
                className="rounded-md border border-destructive/50 bg-destructive/10 px-3 py-2 text-sm text-destructive"
              >
                {error}
              </div>
            )}

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                disabled={submitting}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={submitting || !title.trim() || !projectId}
                data-testid="task-submit"
              >
                {submitting ? "Saving…" : isEdit ? "Save changes" : "Add task"}
              </Button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}