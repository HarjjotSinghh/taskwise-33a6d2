import { NextResponse, type NextRequest } from "next/server";
import { deleteTask } from "@/lib/db/helpers";
import { requireSession, UnauthorizedError } from "@/lib/server/auth-utils";

type RouteCtx = { params: Promise<{ id: string }> };

export async function DELETE(_req: NextRequest, { params }: RouteCtx) {
  try {
    const session = await requireSession();
    const { id } = await params;
    const deletedId = await deleteTask(id, session.userId);
    if (!deletedId) {
      return NextResponse.json({ error: "Not found", code: "NOT_FOUND" }, { status: 404 });
    }
    return NextResponse.json({ ok: true, id: deletedId });
  } catch (err) {
    return handleError(err, "DELETE /api/tasks/[id]/delete");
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