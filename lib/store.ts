import { promises as fs } from "fs";
import path from "path";
import { kv, kvConfigured } from "./kv";
import { SEED_TOOLS } from "./seed";
import type { Comparison, Tool } from "./types";

// Persistence for tools submitted through the app.
// Three backends, chosen automatically:
//  1. A hosted Redis database, when its environment variables are set (see lib/kv.ts).
//  2. A JSON file in .data/, for running locally.
//  3. The host's temporary folder, when hosted without a database. Data there is
//     not shared between server instances and is lost on restart.
// Nothing else in the app touches storage directly.

const HOSTED = Boolean(process.env.VERCEL);
const DATA_DIR = process.env.DATA_DIR || (HOSTED ? "/tmp/blackskies" : path.join(process.cwd(), ".data"));
const FILE = path.join(DATA_DIR, "hub.json");
const KEY = "blackskies:hub";

/** A public demo: visitors can add and remove their own submissions but not the sample tools. */
export const PUBLIC_DEMO = process.env.PUBLIC_DEMO === "1" || (HOSTED && process.env.PUBLIC_DEMO !== "0");
const MAX_SUBMITTED = 40;

export function storageKind(): "database" | "file" | "temporary" {
  return kvConfigured() ? "database" : HOSTED ? "temporary" : "file";
}

interface StoreShape {
  submitted: Tool[];
  /** IDs of sample tools that have been deleted from the library. */
  removed: string[];
  comparisons: Record<string, Comparison>;
}

function normalize(parsed: Partial<StoreShape> | null): StoreShape {
  return {
    submitted: Array.isArray(parsed?.submitted) ? parsed!.submitted : [],
    removed: Array.isArray(parsed?.removed) ? parsed!.removed : [],
    comparisons: parsed?.comparisons ?? {},
  };
}

async function read(): Promise<StoreShape> {
  if (kvConfigured()) {
    const raw = await kv<string | null>(["GET", KEY]);
    try {
      return normalize(raw ? (JSON.parse(raw) as Partial<StoreShape>) : null);
    } catch {
      return normalize(null);
    }
  }
  try {
    return normalize(JSON.parse(await fs.readFile(FILE, "utf8")) as Partial<StoreShape>);
  } catch {
    return normalize(null);
  }
}

async function write(data: StoreShape): Promise<void> {
  // Keep the saved comparison cache from growing without bound.
  const keys = Object.keys(data.comparisons);
  if (keys.length > 60) for (const k of keys.slice(0, keys.length - 60)) delete data.comparisons[k];

  if (kvConfigured()) {
    await kv(["SET", KEY, JSON.stringify(data)]);
    return;
  }
  await fs.mkdir(DATA_DIR, { recursive: true });
  const tmp = `${FILE}.${process.pid}.tmp`;
  await fs.writeFile(tmp, JSON.stringify(data, null, 2), "utf8");
  await fs.rename(tmp, FILE);
}

/** The current registry: sample tools plus everything submitted. */
export async function getAllTools(): Promise<Tool[]> {
  const { submitted, removed } = await read();
  return [...SEED_TOOLS.filter((t) => !removed.includes(t.id)), ...submitted];
}

export async function getTool(id: string): Promise<Tool | undefined> {
  return (await getAllTools()).find((t) => t.id === id);
}

export async function addTool(tool: Tool): Promise<void> {
  const data = await read();
  data.submitted.push(tool);
  // On a public demo, the oldest submissions make room for new ones.
  if (PUBLIC_DEMO && data.submitted.length > MAX_SUBMITTED) data.submitted = data.submitted.slice(-MAX_SUBMITTED);
  await write(data);
}

/** Whether this tool may be deleted here. Sample tools are protected on a public demo. */
export function canDelete(tool: Tool): boolean {
  return !(PUBLIC_DEMO && tool.sample);
}

/** Deletes a tool from the library. Returns false if no tool has that ID. */
export async function removeTool(id: string): Promise<boolean> {
  if (PUBLIC_DEMO && SEED_TOOLS.some((t) => t.id === id)) return false;
  const data = await read();
  const before = data.submitted.length;
  data.submitted = data.submitted.filter((t) => t.id !== id);
  if (data.submitted.length === before) {
    if (!SEED_TOOLS.some((t) => t.id === id) || data.removed.includes(id)) return false;
    data.removed.push(id);
  }
  await write(data);
  return true;
}

export function slugify(name: string): string {
  return (
    name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 48) || "tool"
  );
}

export async function uniqueId(name: string): Promise<string> {
  const ids = new Set([...SEED_TOOLS, ...(await getAllTools())].map((t) => t.id));
  const base = slugify(name);
  let id = base;
  let n = 2;
  while (ids.has(id)) id = `${base}-${n++}`;
  return id;
}

/** Cache for live AI comparisons so a pair is only sent to the LLM once. */
export async function getCachedComparison(key: string): Promise<Comparison | undefined> {
  return (await read()).comparisons[key];
}

export async function cacheComparison(key: string, value: Comparison): Promise<void> {
  const data = await read();
  data.comparisons[key] = value;
  await write(data);
}
