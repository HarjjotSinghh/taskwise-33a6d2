import { NextResponse, type NextRequest } from "next/server";
import { updateTask } from "@/lib/db/helpers";
import { requireSession, UnauthorizedError } from "@/lib/server/auth-utils";
import { z } from "zod";

type RouteCtx = { params: Promise<{ id: string }> };

const patchTaskSchema = z
  .object({
    title: z.string().min(1).max(500).optional(),
    description: z.string().max(5000).nullish(),
    dueDate: z.union([z.string(), z.number(), z.date()]).transform((v) =>
      typeof v === "string" ? v : new Date(v).toISOString(),
    ).nullish(),
    priority: z.enum(["low", "medium", "high", "urgent"]).optional(),
    status: z.enum(["todo", "in_progress", "done", "cancelled"]).optional()})
  .strict();

export async function PATCH(req: NextRequest, { params }: RouteCtx) {
  try {
    const session = await requireSession();
    const { id } = await params;
    const body = await req.json();
    const parsed = patchTaskSchema.safeParse(body);
    if (!parsed.success) {
      const first = parsed.error.issues[0];
      const fieldMsg =
        first && first.path.length > 0
          ? `${String(first.path[first.path.length - 1])}: ${first.message}`
          : first?.message;
      return NextResponse.json(
        { error: fieldMsg ?? "Invalid input", code: "BAD_REQUEST", issues: parsed.error.issues },
        { status: 400 },
      );
    }

    const patch: Record<string, unknown> = { ...parsed.data };
    if (parsed.data.status === "done") {
      patch.completedAt = new Date();
    } else if (typeof parsed.data.status === "string") {
      patch.completedAt = null;
    }

    const item = await updateTask(id, session.userId, patch as Partial<Parameters<typeof updateTask>[2]>);
    if (!item) {
      return NextResponse.json({ error: "Not found", code: "NOT_FOUND" }, { status: 404 });
    }
    return NextResponse.json({ ok: true, task: item });
  } catch (err) {
    return handleError(err, "PATCH /api/tasks/[id]/update");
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