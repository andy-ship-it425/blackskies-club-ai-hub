import { kv, kvConfigured } from "./kv";

// Limits how many AI requests one visitor, and all visitors together, can make,
// so a public link cannot run up the API bill. Counts live in the database when
// one is configured, otherwise in memory (enough for local use).

const PER_VISITOR_PER_HOUR = Number(process.env.AI_LIMIT_PER_VISITOR_HOUR || 40);
const ALL_VISITORS_PER_DAY = Number(process.env.AI_LIMIT_PER_DAY || 400);

const memory = new Map<string, { n: number; resetAt: number }>();

async function bump(key: string, windowSeconds: number): Promise<number> {
  if (kvConfigured()) {
    const n = await kv<number>(["INCR", key]);
    if (n === 1) await kv(["EXPIRE", key, windowSeconds]);
    return n;
  }
  const now = Date.now();
  const entry = memory.get(key);
  if (!entry || entry.resetAt < now) {
    memory.set(key, { n: 1, resetAt: now + windowSeconds * 1000 });
    return 1;
  }
  return ++entry.n;
}

function visitor(req: Request): string {
  const forwarded = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return forwarded || req.headers.get("x-real-ip") || "local";
}

/** Returns a message if this request is over a limit, otherwise null. */
export async function overAiLimit(req: Request): Promise<string | null> {
  try {
    const hour = Math.floor(Date.now() / 3_600_000);
    const day = Math.floor(Date.now() / 86_400_000);
    if ((await bump(`blackskies:rl:day:${day}`, 86_400)) > ALL_VISITORS_PER_DAY) {
      return "This demo has reached its daily limit for AI requests. Try again tomorrow.";
    }
    if ((await bump(`blackskies:rl:${visitor(req)}:${hour}`, 3_600)) > PER_VISITOR_PER_HOUR) {
      return "You have reached this demo's hourly limit for AI requests. Try again in an hour.";
    }
    return null;
  } catch {
    // If the counter itself fails, let the request through rather than break the demo.
    return null;
  }
}
