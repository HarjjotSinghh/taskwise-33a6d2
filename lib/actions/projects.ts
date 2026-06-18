"use server";

import { listProjects, getProjectById, createProject, updateProject, deleteProject, type ListProjectsOpts } from "@/lib/db/helpers";
import { insertProjectSchema, updateProjectSchema } from "@/lib/validators/projects";
import { requireSession, UnauthorizedError } from "@/lib/server/auth-utils";

function fail(err: unknown) {
  if (err && typeof err === "object" && "code" in err) {
    const e = err as { code: unknown; message?: unknown };
    const error = typeof e.message === "string" ? e.message : "Error";
    const code = typeof e.code === "string" ? e.code : "INTERNAL";
    return { ok: false as const, error, code };
  }
  const message = err instanceof Error ? err.message : "Internal error";
  return { ok: false as const, error: message, code: "INTERNAL" };
}

export async function listProjectsAction(opts: Omit<ListProjectsOpts, "userId"> = {}) {
  try {
    const session = await requireSession();
    const result = await listProjects({ ...opts, userId: session.userId });
    return { ok: true as const, data: result };
  } catch (err) {
    return fail(err);
  }
}

export async function getProjectAction(id: string) {
  try {
    const session = await requireSession();
    const row = await getProjectById(id, session.userId);
    if (!row) return { ok: false as const, error: "Not found", code: "NOT_FOUND" as const };
    return { ok: true as const, data: row };
  } catch (err) {
    return fail(err);
  }
}

export async function createProjectAction(input: unknown) {
  try {
    const session = await requireSession();
    const parsed = insertProjectSchema.safeParse(input);
    if (!parsed.success) { const first = parsed.error.issues[0]; const fieldMsg = first && first.path.length > 0 ? `${String(first.path[first.path.length - 1])}: ${first.message}` : first?.message; return { ok: false as const, error: fieldMsg ?? "Invalid input", code: "BAD_REQUEST" as const, issues: parsed.error.issues }; }
    // Owner is server-injected from the session - never trust the client.
    const row = await createProject({ ...parsed.data, userId: session.userId } as any);
    return { ok: true as const, data: row };
  } catch (err) {
    return fail(err);
  }
}

export async function updateProjectAction(id: string, patch: unknown) {
  try {
    const session = await requireSession();
    const parsed = updateProjectSchema.safeParse(patch);
    if (!parsed.success) { const first = parsed.error.issues[0]; const fieldMsg = first && first.path.length > 0 ? `${String(first.path[first.path.length - 1])}: ${first.message}` : first?.message; return { ok: false as const, error: fieldMsg ?? "Invalid input", code: "BAD_REQUEST" as const, issues: parsed.error.issues }; }
    const row = await updateProject(id, session.userId, parsed.data as any);
    if (!row) return { ok: false as const, error: "Not found", code: "NOT_FOUND" as const };
    return { ok: true as const, data: row };
  } catch (err) {
    return fail(err);
  }
}

export async function deleteProjectAction(id: string) {
  try {
    const session = await requireSession();
    const deletedId = await deleteProject(id, session.userId);
    if (!deletedId) return { ok: false as const, error: "Not found", code: "NOT_FOUND" as const };
    return { ok: true as const, data: { id: deletedId } };
  } catch (err) {
    return fail(err);
  }
}
