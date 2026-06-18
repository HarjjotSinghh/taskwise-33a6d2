import { NextResponse, type NextRequest } from "next/server";
import { and, asc, eq, ne, inArray } from "drizzle-orm";
import { db } from "@/lib/db";
import { projects, tasks } from "@/lib/db/domain";
import { requireSession, UnauthorizedError } from "@/lib/server/auth-utils";


function isoDateOnly(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export async function GET(_req: NextRequest) {
  try {
    const session = await requireSession();
    const now = new Date();
    const todayStr = isoDateOnly(now);
    const tomorrow = new Date(now);
    tomorrow.setDate(tomorrow.getDate() + 1);
    const tomorrowStr = isoDateOnly(tomorrow);

    // Pull all open tasks for the user, then bucket in JS by due-date comparison
    // (dueDate is stored as ISO date string YYYY-MM-DD; string compare works).
    const openRows = await db
      .select({
        id: tasks.id,
        title: tasks.title,
        priority: tasks.priority,
        dueDate: tasks.dueDate,
        status: tasks.status,
        projectId: tasks.projectId,
        createdAt: tasks.createdAt})
      .from(tasks)
      .where(
        and(
          eq(tasks.userId, session.userId),
          ne(tasks.status, "done"),
          ne(tasks.status, "cancelled"),
        ),
      )
      .orderBy(asc(tasks.dueDate), asc(tasks.createdAt));

    // Bucket
    const overdue: typeof openRows = [];
    const today: typeof openRows = [];
    const upcoming: typeof openRows = [];
    const noDue: typeof openRows = [];

    for (const t of openRows) {
      if (!t.dueDate) {
        noDue.push(t);
      } else if (t.dueDate < todayStr) {
        overdue.push(t);
      } else if (t.dueDate >= todayStr && t.dueDate < tomorrowStr) {
        today.push(t);
      } else {
        upcoming.push(t);
      }
    }

    // Build groups: project id -> { project, tasks[] }
    const projectIds = Array.from(
      new Set([...overdue, ...today, ...upcoming, ...noDue].map((t) => t.projectId)),
    );

    const projectMap = new Map<
      string,
      { id: string; name: string; color: string | null }
    >();
    if (projectIds.length > 0) {
      const projectRows = await db
        .select({ id: projects.id, name: projects.name, color: projects.color })
        .from(projects)
        .where(
          and(
            eq(projects.userId, session.userId),
            inArray(projects.id, projectIds),
          ),
        );
      for (const p of projectRows) {
        projectMap.set(p.id, { id: p.id, name: p.name, color: p.color });
      }
    }

    const buildGroups = (rows: typeof openRows) => {
      const groups: Array<{
        project: { id: string; name: string; color: string | null };
        tasks: Array<{ id: string; title: string; priority: string; dueDate: string | null }>;
      }> = [];
      const byProject = new Map<
        string,
        { project: { id: string; name: string; color: string | null }; tasks: Array<{ id: string; title: string; priority: string; dueDate: string | null }> }
      >();
      for (const t of rows) {
        const proj = projectMap.get(t.projectId) ?? {
          id: t.projectId,
          name: "Untitled project",
          color: "#FF5A1F"};
        const bucket = byProject.get(proj.id) ?? { project: proj, tasks: [] };
        bucket.tasks.push({
          id: t.id,
          title: t.title,
          priority: t.priority,
          dueDate: t.dueDate});
        byProject.set(proj.id, bucket);
      }
      for (const g of byProject.values()) groups.push(g);
      return groups;
    };

    return NextResponse.json({
      ok: true,
      now: now.toISOString(),
      overdue: buildGroups(overdue),
      today: buildGroups(today),
      upcoming: buildGroups(upcoming),
      noDue: buildGroups(noDue),
      groups: buildGroups([...overdue, ...today]),
      counts: {
        overdue: overdue.length,
        today: today.length,
        upcoming: upcoming.length,
        noDue: noDue.length}});
  } catch (err) {
    return handleError(err, "GET /api/today");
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