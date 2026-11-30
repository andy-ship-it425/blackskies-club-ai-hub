import { NextResponse } from "next/server";
import { overAiLimit } from "@/lib/guard";
import { AiError, aiMode } from "@/lib/ai/client";
import { planWorkflow } from "@/lib/ai/workflow";
import { getAllTools } from "@/lib/store";

export const dynamic = "force-dynamic";
export const maxDuration = 120;

export async function POST(req: Request) {
  let body: { request?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "The request was not valid JSON." }, { status: 400 });
  }
  const request = (body.request ?? "").toString().trim().slice(0, 1500);
  if (request.length < 12) {
    return NextResponse.json({ error: "Describe the research task in a sentence or more." }, { status: 400 });
  }

  if (aiMode() === "live") {
    const limited = await overAiLimit(req);
    if (limited) return NextResponse.json({ error: limited }, { status: 429 });
  }

  // Always planned against the registry as it is right now, including tools submitted a moment ago.
  const tools = await getAllTools();
  try {
    const plan = await planWorkflow(request, tools);
    return NextResponse.json({ plan, tools });
  } catch (err) {
    const message = err instanceof AiError ? err.message : "The workflow could not be planned. Try again.";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
