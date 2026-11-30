import { NextResponse } from "next/server";
import { PublishSchema } from "@/lib/schemas";
import { addTool, getAllTools, uniqueId } from "@/lib/store";
import type { Tool, ToolProfile } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json({ tools: await getAllTools() });
}

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "The request was not valid JSON." }, { status: 400 });
  }
  const parsed = PublishSchema.safeParse(body);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    return NextResponse.json(
      { error: `Check the "${issue.path.join(".") || "profile"}" field: ${issue.message}` },
      { status: 400 },
    );
  }
  const { developer, url, access, profileSource, ...profile } = parsed.data;
  if (url && !/^https?:\/\//i.test(url)) {
    return NextResponse.json({ error: "The link must start with http:// or https://" }, { status: 400 });
  }

  const tool: Tool = {
    ...(profile as ToolProfile),
    id: await uniqueId(profile.name),
    origin: "internal",
    developer,
    url: url || undefined,
    access: access || "Ask the developer for access",
    createdAt: new Date().toISOString().slice(0, 10),
    profileSource,
    sample: false,
  };
  await addTool(tool);
  return NextResponse.json({ tool }, { status: 201 });
}
