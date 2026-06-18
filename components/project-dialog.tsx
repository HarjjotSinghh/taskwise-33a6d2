"use client";

import { useState } from "react";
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
import { createProjectAction } from "@/lib/actions/projects";

const COLOR_SWATCHES = [
  "#0A0A0A",
  "#10B981",
  "#3D5AFE",
  "#F59E0B",
  "#FF5A1F",
  "#A1A1AA",
  "#EC4899",
  "#0EA5E9"];

export type ProjectDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreated?: (id: string) => void;
};

export function ProjectDialog({ open, onOpenChange, onCreated }: ProjectDialogProps) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [color, setColor] = useState<string>(COLOR_SWATCHES[1] ?? "#10B981");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function reset() {
    setName("");
    setDescription("");
    setColor(COLOR_SWATCHES[1] ?? "#10B981");
    setError(null);
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!name.trim()) {
      setError("Name is required");
      return;
    }
    setSubmitting(true);
    setError(null);
    const payload: Record<string, unknown> = {
      name: name.trim(),
      color};
    const trimmedDesc = description.trim();
    if (trimmedDesc) payload.description = trimmedDesc;

    const res = await createProjectAction(payload);
    setSubmitting(false);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    const id = (res.data as { id?: string }).id;
    reset();
    onOpenChange(false);
    if (id) onCreated?.(id);
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) reset();
        onOpenChange(next);
      }}
    >
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-display text-xl">Start a project</DialogTitle>
          <DialogDescription>
            Give it a name. A color tag helps it stand out at a glance.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={onSubmit} className="space-y-4" data-testid="project-form">
          <div className="space-y-1.5">
            <Label htmlFor="projectName">Name</Label>
            <Input
              id="projectName"
              autoFocus
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Q4 Marketing Site"
              maxLength={80}
              data-testid="project-name-input"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="projectDescription">Description</Label>
            <Textarea
              id="projectDescription"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What's this project about? (optional)"
              rows={3}
              maxLength={500}
              data-testid="project-description-input"
            />
          </div>

          <div className="space-y-1.5">
            <Label>Color tag</Label>
            <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Project color">
              {COLOR_SWATCHES.map((c) => {
                const active = c === color;
                return (
                  <button
                    key={c}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    aria-label={`Pick color ${c}`}
                    onClick={() => setColor(c)}
                    className={
                      "h-7 w-7 rounded-full border-2 transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background " +
                      (active ? "scale-110 border-foreground" : "border-border hover:scale-105")
                    }
                    style={{ backgroundColor: c }}
                    data-testid={`color-swatch-${c}`}
                  />
                );
              })}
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
            <Button type="submit" disabled={submitting || !name.trim()} data-testid="project-submit">
              {submitting ? "Saving…" : "Create project"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}