import { NextResponse } from "next/server";
import { overAiLimit } from "@/lib/guard";
import { AiError, aiMode } from "@/lib/ai/client";
import { documentTool } from "@/lib/ai/document";
import { fetchGithubReadme } from "@/lib/github";

export const dynamic = "force-dynamic";
export const maxDuration = 120;

const MAX_DOCS = 30000;

export async function POST(req: Request) {
  let body: { docs?: string; githubUrl?: string; name?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "The request was not valid JSON." }, { status: 400 });
  }

  let docs = (body.docs ?? "").toString().slice(0, MAX_DOCS).trim();
  const githubUrl = (body.githubUrl ?? "").toString().trim();
  let readme: { attempted: boolean; retrieved: boolean; reason?: string } = { attempted: false, retrieved: false };

  // A GitHub link only counts as analyzed if its README was actually retrieved.
  if (githubUrl) {
    const result = await fetchGithubReadme(githubUrl);
    readme = { attempted: true, retrieved: result.retrieved, reason: result.reason };
    if (result.retrieved && result.text) docs = `${docs}\n\n${result.text}`.trim().slice(0, MAX_DOCS);
  }

  if (docs.length < 40) {
    return NextResponse.json(
      {
        error: readme.attempted && !readme.retrieved
          ? `The GitHub README could not be read: ${readme.reason} Paste the documentation instead.`
          : "Write at least 40 characters describing the tool, or paste your README.",
        readme,
      },
      { status: 400 },
    );
  }

  if (aiMode() === "live") {
    const limited = await overAiLimit(req);
    if (limited) return NextResponse.json({ error: limited }, { status: 429 });
  }

  try {
    const { profile, mode } = await documentTool(docs, { name: body.name?.toString().trim() || undefined });
    return NextResponse.json({ profile, mode, readme });
  } catch (err) {
    const message = err instanceof AiError ? err.message : "The profile could not be generated. Try again.";
    return NextResponse.json({ error: message, readme }, { status: 502 });
  }
}
