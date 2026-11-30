import { NextResponse } from "next/server";
import { overAiLimit } from "@/lib/guard";
import { AiError, aiMode } from "@/lib/ai/client";
import { compareTools } from "@/lib/ai/compare";
import { ProfileSchema } from "@/lib/schemas";
import { findSimilar } from "@/lib/similarity";
import { getAllTools } from "@/lib/store";
import type { ToolProfile } from "@/lib/types";

export const dynamic = "force-dynamic";
export const maxDuration = 120;

/**
 * Two uses:
 *  { ids: [...] }   compare registered tools with each other
 *  { draft: {...} } find registered tools that overlap with an unpublished draft
 */
export async function POST(req: Request) {
  let body: { ids?: string[]; draft?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "The request was not valid JSON." }, { status: 400 });
  }
  if (aiMode() === "live") {
    const limited = await overAiLimit(req);
    if (limited) return NextResponse.json({ error: limited }, { status: 429 });
  }

  const all = await getAllTools();

  try {
    if (Array.isArray(body.ids)) {
      const tools = body.ids.slice(0, 6).map((id) => all.find((t) => t.id === id)).filter((t) => !!t);
      if (tools.length < 2) return NextResponse.json({ error: "Two or more registered tools are needed." }, { status: 400 });
      return NextResponse.json({ comparison: await compareTools(tools) });
    }

    if (body.draft) {
      const parsed = ProfileSchema.safeParse(body.draft);
      if (!parsed.success) return NextResponse.json({ error: "The draft profile is incomplete." }, { status: 400 });
      const draft = { ...(parsed.data as ToolProfile), id: "__draft__" };
      const internal = all.filter((t) => t.origin === "internal");
      const matches = findSimilar(draft, internal, 3);
      const results = await Promise.all(
        matches.map(async (m) => {
          const other = internal.find((t) => t.id === m.toolId)!;
          return { match: m, tool: other, comparison: await compareTools([draft, other], { cache: false }) };
        }),
      );
      return NextResponse.json({ matches: results });
    }
  } catch (err) {
    const message = err instanceof AiError ? err.message : "The comparison could not be completed. Try again.";
    return NextResponse.json({ error: message }, { status: 502 });
  }

  return NextResponse.json({ error: "Send either ids or a draft." }, { status: 400 });
}
