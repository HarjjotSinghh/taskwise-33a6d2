import { NextResponse, type NextRequest } from "next/server";
import { asc, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { projects, tasks } from "@/lib/db/domain";
import { requireSession, UnauthorizedError } from "@/lib/server/auth-utils";

export async function GET(_req: NextRequest) {
  try {
    const session = await requireSession();

    const [projectRows, taskRows] = await Promise.all([
      db
        .select()
        .from(projects)
        .where(eq(projects.userId, session.userId))
        .orderBy(asc(projects.createdAt)),
      db
        .select()
        .from(tasks)
        .where(eq(tasks.userId, session.userId))
        .orderBy(asc(tasks.createdAt))]);

    const exportedAt = new Date().toISOString();

    // Friendly payload: each project carries its own tasks; a flat tasks array
    // is included for clients that want a single list.
    const tasksByProject = new Map<string, typeof taskRows>();
    for (const t of taskRows) {
      const arr = tasksByProject.get(t.projectId) ?? [];
      arr.push(t);
      tasksByProject.set(t.projectId, arr);
    }

    const projectsWithTasks = projectRows.map((p) => ({
      ...p,
      tasks: tasksByProject.get(p.id) ?? []}));

    return NextResponse.json({
      ok: true,
      exportedAt,
      user: { id: session.userId, email: session.email },
      projects: projectsWithTasks,
      tasks: taskRows,
      counts: {
        projects: projectRows.length,
        tasks: taskRows.length,
        completed: taskRows.filter((t) => t.status === "done").length}});
  } catch (err) {
    return handleError(err, "GET /api/export");
  }
}

function handleError(err: unknown, ctx: string) {
  if (err instanceof UnauthorizedError) {
    return NextResponse.json({ error: err.message, code: "UNAUTHORIZED" }, { status: 401 });
  }
  console.error(`[${ctx}]`, err);
  const message = err instanceof Error ? err.message : "Internal error";
  return NextResponse.json({ error: message, code: "INTERNAL" }, { status: 500 });
}