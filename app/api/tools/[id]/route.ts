import { NextResponse } from "next/server";
import { canDelete, getTool, removeTool } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const tool = await getTool(id);
  if (tool && !canDelete(tool)) {
    return NextResponse.json({ error: "Sample tools cannot be deleted on the public demo." }, { status: 403 });
  }
  const removed = await removeTool(id);
  if (!removed) return NextResponse.json({ error: "That tool is not in the library." }, { status: 404 });
  return NextResponse.json({ ok: true });
}
