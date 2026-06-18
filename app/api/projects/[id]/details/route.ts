import { NextResponse, type NextRequest } from "next/server";
import { and, asc, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { projects, tasks } from "@/lib/db/domain";
import { requireSession, UnauthorizedError } from "@/lib/server/auth-utils";

type RouteCtx = { params: Promise<{ id: string }> };

export async function GET(_req: NextRequest, { params }: RouteCtx) {
  try {
    const session = await requireSession();
    const { id } = await params;

    const projectRows = await db
      .select()
      .from(projects)
      .where(and(eq(projects.id, id), eq(projects.userId, session.userId)))
      .limit(1);
    const project = projectRows[0];
    if (!project) {
      return NextResponse.json({ error: "Not found", code: "NOT_FOUND" }, { status: 404 });
    }

    const taskRows = await db
      .select({
        id: tasks.id,
        title: tasks.title,
        status: tasks.status,
        priority: tasks.priority,
        dueDate: tasks.dueDate})
      .from(tasks)
      .where(and(eq(tasks.projectId, id), eq(tasks.userId, session.userId)))
      .orderBy(asc(tasks.createdAt));

    return NextResponse.json({
      ok: true,
      project: {
        id: project.id,
        name: project.name,
        description: project.description,
        color: project.color,
        createdAt: project.createdAt},
      tasks: taskRows});
  } catch (err) {
    return handleError(err, "GET /api/projects/[id]/details");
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