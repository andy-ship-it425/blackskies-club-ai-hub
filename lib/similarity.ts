import { FUNCTIONS, type Comparison, type FunctionKey, type SimilarMatch, type ToolProfile } from "./types";

// Structured similarity between tool profiles. No LLM is involved here.
// Score = shared documented functions (Jaccard) blended with the similarity of
// the profile text (TF-IDF cosine), so tools match on what they do even when
// their names and wording differ. The LLM, when configured, only explains
// matches that this module finds.

type Profiled = ToolProfile & { id: string };

const STOP = new Set(
  "a an and are as at be by for from has have in into is it its of on or that the their this to with when where which each can not does do than then them they you your up one two three more most other such also per via using used use tool tools company companies analyst analysts".split(
    " ",
  ),
);

function stem(w: string): string {
  if (w.length > 5 && w.endsWith("ies")) return w.slice(0, -3) + "y";
  if (w.length > 5 && w.endsWith("ing")) return w.slice(0, -3);
  if (w.length > 4 && w.endsWith("es")) return w.slice(0, -2);
  if (w.length > 4 && w.endsWith("ed")) return w.slice(0, -2);
  if (w.length > 3 && w.endsWith("s") && !w.endsWith("ss")) return w.slice(0, -1);
  return w;
}

export function tokens(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9&\-\s]/g, " ")
    .split(/\s+/)
    .map((w) => w.replace(/^-+|-+$/g, ""))
    .filter((w) => w.length > 1 && !STOP.has(w))
    .map(stem);
}

function profileText(t: ToolProfile): string {
  return [
    t.description,
    ...t.capabilities,
    ...t.useCases,
    ...t.tags,
    ...t.functions.map((f) => FUNCTIONS[f] ?? ""),
  ].join(" ");
}

function tf(words: string[]): Map<string, number> {
  const m = new Map<string, number>();
  for (const w of words) m.set(w, (m.get(w) ?? 0) + 1);
  return m;
}

function cosine(a: Map<string, number>, b: Map<string, number>, idf: Map<string, number>): number {
  let dot = 0;
  let na = 0;
  let nb = 0;
  for (const [w, x] of a) {
    const wa = x * (idf.get(w) ?? 1);
    na += wa * wa;
    const y = b.get(w);
    if (y) dot += wa * y * (idf.get(w) ?? 1);
  }
  for (const [w, y] of b) {
    const wb = y * (idf.get(w) ?? 1);
    nb += wb * wb;
  }
  return na && nb ? dot / Math.sqrt(na * nb) : 0;
}

function buildIdf(docs: Map<string, number>[]): Map<string, number> {
  const df = new Map<string, number>();
  for (const d of docs) for (const w of d.keys()) df.set(w, (df.get(w) ?? 0) + 1);
  const idf = new Map<string, number>();
  for (const [w, n] of df) idf.set(w, Math.log(1 + docs.length / n));
  return idf;
}

function jaccard<T>(a: T[], b: T[]): number {
  const A = new Set(a);
  const B = new Set(b);
  let inter = 0;
  for (const x of A) if (B.has(x)) inter++;
  const union = A.size + B.size - inter;
  return union ? inter / union : 0;
}

/** Lowercases a label's first letter unless it starts with an acronym such as SEC or DCF. */
export function lowerLabel(s: string): string {
  return /^[A-Z][A-Z0-9]/.test(s) ? s : s.charAt(0).toLowerCase() + s.slice(1);
}

export const SIMILARITY_THRESHOLD = 0.2;

/** Tools in `pool` that overlap with `target`, strongest first. */
export function findSimilar(target: Profiled, pool: Profiled[], limit = 4): SimilarMatch[] {
  const others = pool.filter((t) => t.id !== target.id);
  const vectors = new Map<string, Map<string, number>>();
  for (const t of [target, ...others]) vectors.set(t.id, tf(tokens(profileText(t))));
  const idf = buildIdf([...vectors.values()]);
  const tv = vectors.get(target.id)!;

  return others
    .map((o) => {
      const shared = target.functions.filter((f) => o.functions.includes(f)) as FunctionKey[];
      const score =
        0.55 * jaccard(target.functions, o.functions) + 0.45 * cosine(tv, vectors.get(o.id)!, idf);
      return { toolId: o.id, score: Math.round(score * 100) / 100, sharedFunctions: shared };
    })
    .filter((m) => m.score >= SIMILARITY_THRESHOLD && m.sharedFunctions.length > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}

/** Groups of mutually overlapping tools (connected components over the threshold). */
export function findClusters(pool: Profiled[]): { toolIds: string[]; sharedFunctions: FunctionKey[] }[] {
  const adj = new Map<string, Set<string>>();
  for (const t of pool) {
    for (const m of findSimilar(t, pool, 6)) {
      if (!adj.has(t.id)) adj.set(t.id, new Set());
      if (!adj.has(m.toolId)) adj.set(m.toolId, new Set());
      adj.get(t.id)!.add(m.toolId);
      adj.get(m.toolId)!.add(t.id);
    }
  }
  const seen = new Set<string>();
  const clusters: { toolIds: string[]; sharedFunctions: FunctionKey[] }[] = [];
  for (const t of pool) {
    if (seen.has(t.id) || !adj.has(t.id)) continue;
    const stack = [t.id];
    const ids: string[] = [];
    while (stack.length) {
      const id = stack.pop()!;
      if (seen.has(id)) continue;
      seen.add(id);
      ids.push(id);
      for (const n of adj.get(id) ?? []) if (!seen.has(n)) stack.push(n);
    }
    if (ids.length < 2) continue;
    const members = pool.filter((p) => ids.includes(p.id));
    const counts = new Map<FunctionKey, number>();
    for (const m of members) for (const f of m.functions) counts.set(f, (counts.get(f) ?? 0) + 1);
    const shared = [...counts.entries()]
      .filter(([, n]) => n >= 2)
      .sort((a, b) => b[1] - a[1])
      .map(([f]) => f);
    clusters.push({ toolIds: members.map((m) => m.id), sharedFunctions: shared });
  }
  return clusters.sort((a, b) => b.toolIds.length - a.toolIds.length);
}

/**
 * Comparison built from the documented profiles alone: shared functions, the
 * capability statements that match most closely, and the ones that do not match.
 */
export function structuredComparison(tools: Profiled[]): Omit<Comparison, "mode"> {
  const sharedFns = (Object.keys(FUNCTIONS) as FunctionKey[]).filter(
    (f) => tools.filter((t) => t.functions.includes(f)).length >= 2,
  );

  const caps = tools.map((t) => t.capabilities.map((c) => ({ text: c, v: tf(tokens(c)) })));
  const idf = buildIdf(caps.flat().map((c) => c.v));
  const matched = tools.map(() => new Set<number>());
  const overlapping: string[] = sharedFns.map(
    (f) =>
      `${FUNCTIONS[f]}: documented by ${tools
        .filter((t) => t.functions.includes(f))
        .map((t) => t.name)
        .join(", ")}`,
  );

  for (let i = 0; i < tools.length; i++) {
    for (let j = i + 1; j < tools.length; j++) {
      caps[i].forEach((a, ai) => {
        let best = -1;
        let bestScore = 0.28;
        caps[j].forEach((b, bi) => {
          const s = cosine(a.v, b.v, idf);
          if (s > bestScore) {
            bestScore = s;
            best = bi;
          }
        });
        if (best >= 0) {
          matched[i].add(ai);
          matched[j].add(best);
        }
      });
    }
  }

  const distinguishing = tools.map((t, i) => ({
    toolId: t.id,
    points: t.capabilities.filter((_, ci) => !matched[i].has(ci)).slice(0, 3),
  }));

  const names = tools.map((t) => t.name);
  const list = names.length === 2 ? names.join(" and ") : `${names.slice(0, -1).join(", ")} and ${names.at(-1)}`;
  const summary = sharedFns.length
    ? `${list} share ${sharedFns.length === 1 ? "one documented function" : `${sharedFns.length} documented functions`}: ${sharedFns
        .map((f) => lowerLabel(FUNCTIONS[f]))
        .join(", ")}. The capabilities listed under each tool below have no close match in the others.`
    : `${list} have similar wording in their profiles but no documented function in common.`;

  return { toolIds: tools.map((t) => t.id), summary, overlapping, distinguishing };
}
