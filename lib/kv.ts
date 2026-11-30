// Minimal client for an Upstash Redis database over its REST API.
// Used when the app is hosted, where there is no disk to write to.
// The Vercel Marketplace integration sets KV_REST_API_URL / KV_REST_API_TOKEN;
// a database created directly at Upstash uses the UPSTASH_REDIS_REST_* names.

const URL_ = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL || "";
const TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN || "";

export function kvConfigured(): boolean {
  return Boolean(URL_ && TOKEN);
}

/** Runs one Redis command, e.g. kv(["GET", "key"]). Throws if the database rejects it. */
export async function kv<T = unknown>(command: (string | number)[]): Promise<T> {
  const res = await fetch(URL_, {
    method: "POST",
    headers: { Authorization: `Bearer ${TOKEN}`, "Content-Type": "application/json" },
    body: JSON.stringify(command),
    cache: "no-store",
    signal: AbortSignal.timeout(8000),
  });
  const data = (await res.json().catch(() => ({}))) as { result?: T; error?: string };
  if (!res.ok || data.error) throw new Error(`Database error: ${data.error ?? res.status}`);
  return data.result as T;
}
